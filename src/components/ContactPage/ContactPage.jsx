// pages/ContactPage.jsx
const ContactPage = () => {
    // Pas de backend de formulaire pour le moment : on ouvre le client mail de
    // l'utilisateur avec les champs pre-remplis. A remplacer par un vrai
    // service d'envoi (Formspree, EmailJS, API perso...) quand disponible.
    const handleSubmit = (event) => {
        event.preventDefault();
        const { name, email, message } = event.target.elements;
        const subject = encodeURIComponent(`Message de ${name.value} via le portfolio`);
        const body = encodeURIComponent(`${message.value}\n\n— ${name.value} (${email.value})`);
        window.location.href = `mailto:abdoulwes@gmail.com?subject=${subject}&body=${body}`;
    };

    return (
        <div className="contact-page">
            <main>
                <section className="contact-section">
                    <div className="contact-copy">
                        <span className="eyebrow">Contact</span>
                        <h2>On travaille ensemble&nbsp;?</h2>
                        <p className="contact-lede">
                            Écrivez-moi directement à{' '}
                            <a href="mailto:abdoulwes@gmail.com">abdoulwes@gmail.com</a>, ou
                            utilisez le formulaire.
                        </p>

                        <form className="contact-form" onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="name">Nom</label>
                                <input type="text" id="name" name="name" required />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email">Email</label>
                                <input type="email" id="email" name="email" required />
                            </div>
                            <div className="form-group">
                                <label htmlFor="message">Message</label>
                                <textarea id="message" name="message" rows="5" required></textarea>
                            </div>
                            <button type="submit" className="btn">Envoyer</button>
                        </form>
                    </div>

                    <figure className="contact-figure">
                        <img src="./images/mail.png" alt="" aria-hidden="true" />
                    </figure>
                </section>
            </main>
        </div>
    );
};

export default ContactPage;
