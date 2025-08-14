import ChatUI from "../../components/ChatUI";

export default function Chatbot() {
  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="text-gradient">🤖 Meet Priya - Your AI Financial Advisor</h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--gray-600)', maxWidth: '600px', margin: '0 auto' }}>
          Get personalized financial advice, learn about government schemes, and convert currencies in real-time.
          Priya specializes in women's financial empowerment and understands your unique needs.
        </p>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          justifyContent: 'center',
          marginTop: '24px',
          padding: '20px',
          background: 'var(--secondary-rose)',
          borderRadius: '16px',
          border: '2px solid var(--primary-pink)'
        }}>
          <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>💡 Try asking:</div>
          <span className="btn secondary" style={{ fontSize: '0.8rem', padding: '4px 8px' }}>"How to start investing?"</span>
          <span className="btn secondary" style={{ fontSize: '0.8rem', padding: '4px 8px' }}>"Convert 100 USD to INR"</span>
          <span className="btn secondary" style={{ fontSize: '0.8rem', padding: '4px 8px' }}>"Government schemes for women"</span>
          <span className="btn secondary" style={{ fontSize: '0.8rem', padding: '4px 8px' }}>"Emergency fund planning"</span>
        </div>
      </div>

      <ChatUI />

      <div style={{
        marginTop: '40px',
        textAlign: 'center',
        padding: '24px',
        background: 'var(--secondary-lavender)',
        borderRadius: '16px'
      }}>
        <h3 style={{ color: 'var(--primary-purple)', marginBottom: '16px' }}>🌟 Priya's Expertise</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          <div>
            <strong>🏛️ Government Schemes</strong>
            <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>MUDRA loans, housing schemes, education benefits</p>
          </div>
          <div>
            <strong>📈 Investment Guidance</strong>
            <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>SIPs, mutual funds, retirement planning</p>
          </div>
          <div>
            <strong>💰 Budget Planning</strong>
            <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>Emergency funds, expense tracking, savings goals</p>
          </div>
          <div>
            <strong>💱 Currency Exchange</strong>
            <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>Real-time rates for 150+ currencies</p>
          </div>
        </div>
      </div>
    </div>
  );
}
