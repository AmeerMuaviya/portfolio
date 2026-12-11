import { Icon } from "@/components/icons/Icon";
import { contact, profile } from "@/content/cv";
import styles from "./Contact.module.css";
import { ContactActions, ContactForm } from "./ContactForm";
import { LocalTime } from "./LocalTime";

export function Contact() {
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-heading" data-later="">
      <div className={styles.columns}>
        <div className={styles.side}>
          <h2 id="contact-heading" className={styles.heading}>
            <Icon name="bubbles" />
            Contact
          </h2>
          <a href={`mailto:${contact.email}`} className={styles.email} data-magnet="">
            {contact.email}
          </a>
          <ContactActions />
          <dl className={styles.meta}>
            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>
                <Icon name="clock" className={styles.metaIcon} />
                Availability
              </dt>
              <dd className={styles.metaValue}>{profile.availability.join(", ")}</dd>
            </div>
            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>
                <Icon name="pin" className={styles.metaIcon} />
                Location
              </dt>
              <dd className={styles.metaValue}>
                {profile.location}
                <LocalTime className={styles.metaNote} />
              </dd>
            </div>
            <div className={styles.metaItem}>
              <dt className={styles.metaLabel}>
                <Icon name="phone" className={styles.metaIcon} />
                Phone
              </dt>
              <dd>
                <a href={contact.phone.tel} className={styles.metaLink}>
                  {contact.phone.label}
                </a>
              </dd>
            </div>
          </dl>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
