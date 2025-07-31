export default function Footer() {
  return (
    <footer
      style={{
        width: "100%",
        background: "#23252b",
        color: "#c7e2fd",
        textAlign: "center",
        padding: "20px 0 16px 0",
        fontSize: "1.04rem",
        letterSpacing: ".02em",
        marginTop: 60,
        borderTop: "1.5px solid #33384d",
        boxShadow: "0 -1px 18px rgba(20,25,40,0.08)"
      }}
    >
      © {new Date().getFullYear()} AI Tool Hub. All rights reserved.
    </footer>
  );
}
