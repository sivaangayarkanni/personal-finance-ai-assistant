export default function Footer() {
  return (
    <footer style={{ padding: "16px 20px", textAlign: "center", opacity: 0.8 }}>
      © {new Date().getFullYear()} Personal Finance Chatbot — Built with Next.js + Hugging Face
    </footer>
  );
}
