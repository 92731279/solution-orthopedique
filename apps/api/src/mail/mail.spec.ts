import { ConfigService } from "@nestjs/config";
import { MailService } from "./mail.service";
import { customerConfirmation, customerStatusUpdate, shopNewOrder, type OrderDto, type Shop } from "./templates";

const shop: Shop = { name: "Solution Orthopédique", phone: "+216 56 107 992", address: "Tunis", webUrl: "http://localhost:3000" };
const order = (over: Partial<OrderDto> = {}): OrderDto => ({
  number: "MS-ABCD2345", status: "PENDING", fulfillment: "DELIVERY", createdAt: new Date().toISOString(),
  customer: { name: "Sami <b>Trabelsi</b>", phone: "+216 22 345 678", email: "s@x.tn", address: `1 rue "Test" <script>alert(1)</script>`, city: "Tunis", postalCode: "1001" },
  items: [{ productId: "p1", name: "Glucomètre", unitPrice: 89.5, quantity: 2 }],
  subtotal: 179, deliveryFee: 8, discount: 0, promoCode: null, total: 187, ...over,
});

describe("e-mail templates", () => {
  it("escapes customer-controlled text in HTML", () => {
    for (const m of [customerConfirmation(order(), shop), shopNewOrder(order(), shop)]) {
      expect(m.html).not.toContain("<script>");
      expect(m.html).not.toContain("<b>Trabelsi");
      expect(m.html).toContain("&lt;script&gt;");
    }
  });

  it("shows the totals in dinars with 3 decimals", () => {
    const m = customerConfirmation(order(), shop);
    expect(m.text).toContain("187,000 DT");
    expect(m.text).toContain("2 x Glucomètre : 179,000 DT");
    expect(m.subject).toBe("Votre commande MS-ABCD2345 est bien reçue");
  });

  it("uses the shop address for pickup orders", () => {
    const m = customerConfirmation(order({ fulfillment: "PICKUP", deliveryFee: 0, total: 179 }), shop);
    expect(m.text).toContain("Retrait en agence");
    expect(m.text).not.toContain("rue");
  });

  it("only e-mails customers for meaningful status changes", () => {
    expect(customerStatusUpdate(order({ status: "PENDING" }), shop)).toBeNull();
    expect(customerStatusUpdate(order({ status: "PREPARING" }), shop)?.subject).toContain("est en préparation");
    expect(customerStatusUpdate(order({ status: "CANCELLED" }), shop)?.subject).toContain("annulée");
  });
});

describe("MailService without SMTP credentials", () => {
  it("does not throw and does not send", () => {
    const svc = new MailService(new ConfigService({}));
    expect(() => svc.orderCreated(order())).not.toThrow();
    expect(() => svc.orderStatusChanged(order({ status: "DELIVERED" }))).not.toThrow();
  });

  it("shows the promo discount line only when a code was applied", () => {
    expect(customerConfirmation(order(), shop).text).not.toContain("Code ");
    const m = customerConfirmation(order({ discount: 17.9, promoCode: "BIENVENUE10", total: 169.1 }), shop);
    expect(m.text).toContain("Code BIENVENUE10 : -17,900 DT");
    expect(m.html).toContain("BIENVENUE10");
  });
});
