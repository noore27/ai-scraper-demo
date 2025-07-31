import Head from "next/head";

export default function Contact() {
  return (
    <>
      <Head>
        <title>Contact Us | AI Tool Hub</title>
        <meta
          name="description"
          content="Contact AI Tool Hub for questions, suggestions or collaboration. Reach us by email for a quick response."
        />
      </Head>
      <div className="contactContainer">
        <h1 className="contactTitle">Contact Us</h1>
        <p className="contactDesc">
          Do you have any questions, feedback, or partnership ideas?<br />
          We’d love to hear from you! Please feel free to reach out any time.
        </p>
        <div className="contactMailBox">
          <span className="contactMail">
            Email:{" "}
            <a href="mailto:contact@aitoolhub.com">
              contact@aitoolhub.com
            </a>
          </span>
        </div>
        <p className="contactInfo">
          We respond to most inquiries within 24 hours.<br />
          Thank you for reaching out to AI Tool Hub!
        </p>
      </div>
      <style jsx>{`
        .contactContainer {
          max-width: 520px;
          margin: 0 auto;
          padding: 46px 16px 72px 16px;
          background: #fff;
          border-radius: 20px;
          box-shadow: 0 6px 32px rgba(30,38,62,0.09);
          margin-top: 50px;
        }
        .contactTitle {
          font-size: 2rem;
          font-weight: bold;
          color: #222b38;
          margin-bottom: 18px;
          letter-spacing: -1px;
          text-align: center;
        }
        .contactDesc {
          font-size: 1.13rem;
          margin-bottom: 26px;
          color: #232a34;
          line-height: 1.74;
          text-align: center;
        }
        .contactMailBox {
          background: #f4f9fd;
          padding: 24px 14px;
          border-radius: 14px;
          box-shadow: 0 2px 8px rgba(60,112,180,0.07);
          margin-bottom: 22px;
          text-align: center;
        }
        .contactMail {
          font-weight: 600;
          color: #3766d4;
          font-size: 1.11rem;
          letter-spacing: 0.02em;
        }
        .contactMail a {
          color: #2185d5;
          text-decoration: underline;
          font-weight: 600;
        }
        .contactInfo {
          font-size: 1.06rem;
          color: #222f3c;
          text-align: center;
        }
        @media (max-width: 600px) {
          .contactContainer {
            padding: 24px 4vw 44px 4vw;
            border-radius: 12px;
            margin-top: 20px;
          }
          .contactTitle {
            font-size: 1.2rem;
          }
        }
      `}</style>
    </>
  );
}
