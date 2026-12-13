import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createTransport, type Transporter } from "nodemailer";
import { backInStock, passwordReset, customerConfirmation, contactMessage, customerStatusUpdate, shopNewOrder, type Mail, type OrderDto, type Shop } from "./templates";

@Injectable()
export class MailService {
  private readonly log = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  /** Envoi par API HTTPS (Brevo) : seul moyen sur Render gratuit, qui bloque les ports SMTP 25/465/587. */
  private readonly brevoKey: string | undefined;
  private readonly senderEmail: string | undefined;
  private readonly from: string;
  private readonly notifyTo: string | undefined;
  private readonly shop: Shop;

  constructor(config: ConfigService) {
    const user = config.get<string>("SMTP_USER");
    const pass = config.get<string>("SMTP_PASS");
    const port = Number(config.get("SMTP_PORT") ?? 465);
    this.shop = {
      name: config.get("SHOP_NAME") ?? "Solution Orthopédique",
      phone: config.get("SHOP_PHONE") ?? "+216 56 107 992",
      address: config.get("SHOP_ADDRESS") ?? "Tunisie",
      webUrl: (config.get<string>("WEB_URL") ?? "http://localhost:3000").replace(/\/$/, ""),
    };
    this.notifyTo = config.get<string>("ORDER_NOTIFY_EMAIL") || undefined;
    this.brevoKey = config.get<string>("BREVO_API_KEY") || undefined;
    this.senderEmail = config.get<string>("BREVO_SENDER_EMAIL") || user || undefined;
    this.from = config.get<string>("MAIL_FROM") || `"${this.shop.name}" <${user ?? "no-reply@localhost"}>`;
    this.transporter =
      user && pass
        ? createTransport({
            host: config.get("SMTP_HOST") ?? "smtp.gmail.com",
            port,
            secure: config.get("SMTP_SECURE") !== undefined ? config.get("SMTP_SECURE") === "true" : port === 465,
            auth: { user, pass },
            connectionTimeout: 10_000,
            socketTimeout: 15_000,
          })
        : null;
    if (this.brevoKey && !this.senderEmail) this.log.warn("BREVO_API_KEY défini mais BREVO_SENDER_EMAIL manquant : aucun e-mail ne partira.");
    if (!this.canSend()) this.log.warn("Ni BREVO_API_KEY ni SMTP_USER / SMTP_PASS définis : les e-mails sont affichés dans la console, pas envoyés.");
  }

  private canSend() {
    return this.brevoKey ? !!this.senderEmail : !!this.transporter;
  }

  /** Envoi réel : API Brevo (HTTPS) si BREVO_API_KEY existe, sinon SMTP. Lève une erreur en cas d'échec. */
  private async deliver(to: string, mail: Mail, replyTo?: { name: string; email: string }) {
    if (this.brevoKey) {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": this.brevoKey, "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          sender: { name: this.shop.name, email: this.senderEmail },
          to: [{ email: to }],
          subject: mail.subject, htmlContent: mail.html, textContent: mail.text,
          ...(replyTo && { replyTo }),
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!res.ok) throw new Error(`Brevo ${res.status} : ${(await res.text()).slice(0, 200)}`);
      return;
    }
    await this.transporter!.sendMail({
      from: this.from, to, subject: mail.subject, html: mail.html, text: mail.text,
      ...(replyTo && { replyTo: `"${replyTo.name.replace(/["\r\n]/g, "")}" <${replyTo.email}>` }),
    });
  }

  private async send(to: string, mail: Mail) {
    if (!this.canSend()) {
      this.log.log(`[e-mail non envoyé] À : ${to} | Objet : ${mail.subject}\n${mail.text}`);
      return;
    }
    await this.deliver(to, mail);
  }

  /** Never awaited by callers and never throws: a mail problem must not break an order. */
  private background(jobs: Promise<void>[], what: string) {
    void Promise.allSettled(jobs).then((results) => {
      for (const r of results) if (r.status === "rejected") this.log.error(`Échec d'envoi (${what}) : ${(r.reason as Error)?.message ?? r.reason}`);
    });
  }

  orderCreated(order: OrderDto) {
    const jobs = [this.send(order.customer.email, customerConfirmation(order, this.shop))];
    if (this.notifyTo) jobs.push(this.send(this.notifyTo, shopNewOrder(order, this.shop)));
    this.background(jobs, `commande ${order.number}`);
  }

  /** Message du formulaire de contact : envoyé à la boutique, avec Reply-To = visiteur. */
  async contact(msg: { name: string; email: string; subject: string; message: string }) {
    const to = this.notifyTo ?? this.senderEmail ?? (this.transporter ? this.from : undefined);
    const mail = contactMessage(msg, this.shop);
    if (!this.canSend() || !to) {
      this.log.log(`[contact non envoyé] De : ${msg.email} | ${mail.subject}\n${mail.text}`);
      return;
    }
    await this.deliver(to, mail, { name: msg.name, email: msg.email });
  }

  /** Prévient chaque personne inscrite à l'alerte (envois en arrière-plan, jamais bloquants). */
  backInStock(emails: string[], product: { name: string; slug: string }) {
    const mail = backInStock(product, this.shop);
    this.background(emails.map((e) => this.send(e, mail)), `retour en stock ${product.slug}`);
  }

  orderStatusChanged(order: OrderDto) {
    const mail = customerStatusUpdate(order, this.shop);
    if (mail) this.background([this.send(order.customer.email, mail)], `statut ${order.number}`);
  }

  passwordReset(to: string, firstName: string, token: string) {
    const link = `${this.shop.webUrl}/compte/reinitialiser?token=${token}`;
    this.background([this.send(to, passwordReset(link, firstName, this.shop))], "mot de passe oublié");
  }
}
