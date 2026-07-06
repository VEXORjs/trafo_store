package com.example.trafo;

import com.stripe.exception.SignatureVerificationException;
import com.stripe.exception.StripeException;
import com.stripe.model.Event;
import com.stripe.model.EventDataObjectDeserializer;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.net.Webhook;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;


@RestController
@CrossOrigin(origins = {"http://localhost:3000", "http://127.0.0.1:3000"})
@RequestMapping("/api/payment")
public class PaymentController {

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    private final OrderRepository orderRepository;
    private final EmailService emailService;

    public PaymentController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
        this.emailService = emailService;
    }

    @PostMapping("/create-payment-intent")
    public Map<String, String> createPaymentIntent(@RequestBody PaymentRequest paymentRequest) throws StripeException {

        PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(paymentRequest.getAmount())
                .setCurrency(paymentRequest.getCurrency().toLowerCase())
                .setAutomaticPaymentMethods(
                        PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                .setEnabled(true)
                                .build()
                )
                .build();
        // 2. Tutaj utworzymy PaymentIntent
        PaymentIntent paymentIntent = PaymentIntent.create(params);

        String email = paymentRequest.getEmail();

        java.math.BigDecimal finalAmount = java.math.BigDecimal.valueOf(paymentRequest.getAmount()).divide(java.math.BigDecimal.valueOf(100));
        Order order = new Order(email, finalAmount, paymentIntent.getId());
        orderRepository.save(order);
        // 3. Tutaj odeślemy client_secret do frontendu
        Map<String, String> response = new HashMap<>();
        response.put("clientSecret", paymentIntent.getClientSecret());

        return response;
    }

    @PostMapping("/webhook")
    public ResponseEntity<String> handleStripeWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        Event event;

        try {
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            System.out.println("❌ Błąd weryfikacji podpisu: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid signature");
        }

        String eventType = event.getType();
        System.out.println("📬 Odebrano webhook od Stripe. Typ zdarzenia: " + eventType);

        if ("payment_intent.succeeded".equals(eventType)) {
            // Wyciągamy dane o płatności
            EventDataObjectDeserializer dataObjectDeserializer = event.getDataObjectDeserializer();
            if (dataObjectDeserializer.getObject().isPresent()) {
                PaymentIntent paymentIntent = (PaymentIntent) dataObjectDeserializer.getObject().get();

                String stripeId = paymentIntent.getId();
                System.out.println("💰 Płatność zakończona sukcesem dla ID: " + stripeId);
                System.out.println("💵 Kwota: " + paymentIntent.getAmount() + " " + paymentIntent.getCurrency());

                //zmiana statusu w bazie danych na oplacone oraz email do klienta
                Optional<Order> orderOptional = orderRepository.findByStripePaymentIntentId(stripeId);

                if(orderOptional.isPresent()){
                    Order order = orderOptional.get();
                    order.setStatus(OrderStatus.PAID);
                    orderRepository.save(order);
                    System.out.println("✅ Zamówienie #" + order.getId() + " zostało oznaczone jako OPŁACONE w PostgreSQL.");

                    emailService.sendOrderConfirmation(order.getCustomerEmail(), order.getId(), order.getAmount());
                }
                else {
                    System.out.println("⚠️ Otrzymano płatność dla Stripe ID: " + stripeId + ", ale nie znaleziono takiego zamówienia w bazie danych!");
                }
            }
        } else {
            System.out.println("ℹ️ Ignoruję zdarzenie typu: " + eventType);
        }
        return ResponseEntity.ok("Webhook obsluzony prawidlowo");
    }
}