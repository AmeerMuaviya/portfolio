"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { contact, profile } from "@/content/cv";
import styles from "./Contact.module.css";

type FieldErrors = {
  name?: string;
  email?: string;
  message?: string;
};

type SubmitStatus = "idle" | "sending" | "sent" | "failed";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactActions() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number>(0);

  const handleCopy = async () => {
    let didCopy = false;
    try {
      await navigator.clipboard.writeText(contact.email);
      didCopy = true;
    } catch {
      try {
        const helper = document.createElement("textarea");
        helper.value = contact.email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        didCopy = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className={styles.actionsWrap}>
      <div className={styles.actions}>
        <Button type="button" variant="solid" icon={copied ? "check" : "copy"} onClick={handleCopy}>
          {copied ? "Copied" : "Copy email"}
        </Button>
        <Button icon="whatsapp" href={contact.phone.whatsapp} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </Button>
        <Button icon="linkedin" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </Button>
        <Button icon="github" href={contact.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </Button>
        <Button icon="download" href={contact.cv} download="Ameer-Muaviya-CV.pdf">
          Download CV
        </Button>
      </div>
      <span className={styles.srOnly} role="status" aria-live="polite">
        {copied ? "Email address copied to clipboard." : ""}
      </span>
    </div>
  );
}

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");

  // The letter waits inside the envelope until the visitor gets here.
  const [tucked, setTucked] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form || form.getBoundingClientRect().top < window.innerHeight) return;
    setTucked(true);
    const arrival = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        arrival.disconnect();
        setTucked(false);
      },
      { rootMargin: "0px 0px -45% 0px" },
    );
    arrival.observe(form);
    return () => arrival.disconnect();
  }, []);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const focusFirstError = (nextErrors: FieldErrors) => {
    if (nextErrors.message) {
      messageRef.current?.focus();
    } else if (nextErrors.name) {
      nameRef.current?.focus();
    } else if (nextErrors.email) {
      emailRef.current?.focus();
    }
  };

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      nextErrors.name = "Enter your name.";
    } else if (trimmedName.length > 200) {
      nextErrors.name = "Name must be 200 characters or fewer.";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (trimmedEmail.length > 320 || !EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!trimmedMessage) {
      nextErrors.message = "Enter a message.";
    } else if (trimmedMessage.length > 5000) {
      nextErrors.message = "Message must be 5,000 characters or fewer.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      setStatus("idle");
      focusFirstError(clientErrors);
      return;
    }

    setErrors({});
    setStatus("sending");

    try {
      const posted = new Promise((resolve) => setTimeout(resolve, 900));
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          website,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        errors?: FieldErrors;
      } | null;

      await posted;

      if (response.status === 400 && data?.errors) {
        setErrors(data.errors);
        setStatus("idle");
        focusFirstError(data.errors);
        return;
      }

      if (!response.ok || !data?.ok) {
        setStatus("failed");
        return;
      }

      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
    } catch {
      setStatus("failed");
    }
  };

  const inside = tucked || status === "sending" || status === "sent";

  return (
    <form
      ref={formRef}
      className={styles.post}
      onSubmit={handleSubmit}
      onFocus={() => setTucked(false)}
      data-inside={inside ? "" : undefined}
      data-sealed={status === "sent" ? "" : undefined}
      noValidate
    >
      <div className={styles.back} aria-hidden="true" />
      <div className={styles.openFlap} aria-hidden="true" />

      <div className={styles.slot} inert={status === "sending" || status === "sent"}>
        <div className={styles.letter}>
          <p className={styles.greeting}>Dear {profile.name.split(" ")[0]},</p>

          <div className={styles.honeypot} aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="contact-message" className={styles.label}>
              Your message
            </label>
            <textarea
              ref={messageRef}
              id="contact-message"
              name="message"
              rows={3}
              required
              maxLength={5000}
              className={styles.textarea}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              aria-invalid={errors.message ? "true" : undefined}
              aria-describedby={errors.message ? "contact-message-error" : undefined}
            />
            {errors.message ? (
              <span id="contact-message-error" className={styles.error}>
                {errors.message}
              </span>
            ) : null}
          </div>

          <div className={styles.from}>
            <div className={styles.field}>
              <label htmlFor="contact-name" className={styles.label}>
                Your name
              </label>
              <input
                ref={nameRef}
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={200}
                className={styles.input}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                aria-invalid={errors.name ? "true" : undefined}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
              {errors.name ? (
                <span id="contact-name-error" className={styles.error}>
                  {errors.name}
                </span>
              ) : null}
            </div>

            <div className={styles.field}>
              <label htmlFor="contact-email" className={styles.label}>
                Your email
              </label>
              <input
                ref={emailRef}
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={320}
                className={styles.input}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={errors.email ? "true" : undefined}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
              />
              {errors.email ? (
                <span id="contact-email-error" className={styles.error}>
                  {errors.email}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.front}>
        <div className={styles.pocket} aria-hidden="true" />
        <p className={styles.address} aria-hidden="true">
          <span>{profile.name}</span>
          {profile.location}
        </p>
        <div className={styles.submit}>
          {status === "sent" ? (
            <Button type="button" icon="pencil" onClick={() => setStatus("idle")}>
              Write another
            </Button>
          ) : (
            <Button type="submit" variant="solid" icon="plane" disabled={status === "sending"}>
              {status === "sending" ? "Sending..." : "Send message"}
            </Button>
          )}
        </div>
        <div className={styles.flap} aria-hidden="true" />
        <div className={styles.seal} aria-hidden="true" />
      </div>

      <p className={styles.feedback} role="status" aria-live="polite">
        {status === "sent"
          ? "Message sent. I'll reply by email."
          : status === "failed"
            ? `The message didn't send. Email ${contact.email} instead.`
            : ""}
      </p>
    </form>
  );
}
