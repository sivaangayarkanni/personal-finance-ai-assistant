export default function WomenFinance() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero" style={{ padding: '60px 0' }}>
        <div className="container">
          <div className="hero-content">
            <h1>💖 Women's Financial Empowerment Hub</h1>
            <p className="subtitle">
              Unlock exclusive government schemes, quotas, and financial benefits designed for women
            </p>
            <div className="quote">
              <p>"Financial independence is not just about money—it's about choice, freedom, and the power to shape your own destiny."</p>
            </div>
          </div>
        </div>
      </section>

      <div className="container" style={{ padding: '40px 20px' }}>

        {/* Government Schemes Section */}
        <section className="women-section">
          <h2>🏛️ Government Schemes & Quotas for Women</h2>

          <div className="feature-grid">
            <div className="government-scheme">
              <div className="scheme-title">🏦 Pradhan Mantri Mudra Yojana</div>
              <p><strong>Benefit:</strong> Collateral-free loans up to ₹10 lakhs for women entrepreneurs</p>
              <div className="scheme-benefit">✨ Special priority for women applicants</div>
              <div className="scheme-benefit">✨ Lower interest rates for women-led businesses</div>
            </div>

            <div className="government-scheme">
              <div className="scheme-title">🏠 Pradhan Mantri Awas Yojana</div>
              <p><strong>Benefit:</strong> Home ownership scheme with special provisions for women</p>
              <div className="scheme-benefit">✨ Joint ownership mandatory with women as co-owner</div>
              <div className="scheme-benefit">✨ Additional subsidy of ₹2.5 lakhs for women</div>
            </div>

            <div className="government-scheme">
              <div className="scheme-title">💰 Sukanya Samriddhi Yojana</div>
              <p><strong>Benefit:</strong> High-yield savings scheme for girl children</p>
              <div className="scheme-benefit">✨ 8.2% annual interest rate (tax-free)</div>
              <div className="scheme-benefit">✨ Maturity amount can exceed ₹65 lakhs</div>
            </div>

            <div className="government-scheme">
              <div className="scheme-title">🎓 Women's Education Loans</div>
              <p><strong>Benefit:</strong> Special interest rates for women's higher education</p>
              <div className="scheme-benefit">✨ 0.5% interest rate concession</div>
              <div className="scheme-benefit">✨ Extended repayment period</div>
            </div>

            <div className="government-scheme">
              <div className="scheme-title">🚗 Women's Vehicle Loans</div>
              <p><strong>Benefit:</strong> Reduced interest rates for two-wheeler and car loans</p>
              <div className="scheme-benefit">✨ Up to 2% lower interest rates</div>
              <div className="scheme-benefit">✨ Faster loan approval process</div>
            </div>

            <div className="government-scheme">
              <div className="scheme-title">📈 Women-Only Investment Schemes</div>
              <p><strong>Benefit:</strong> Exclusive mutual funds and investment options</p>
              <div className="scheme-benefit">✨ Lower expense ratios</div>
              <div className="scheme-benefit">✨ Special tax benefits under Section 80C</div>
            </div>
          </div>
        </section>

        {/* Quota Information */}
        <section className="card women-special">
          <h2>📊 Women's Quota & Reservations</h2>
          <div className="feature-grid">
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: 'var(--primary-purple)' }}>33%</h3>
              <p>Reservation in Panchayati Raj Institutions</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: 'var(--primary-purple)' }}>50%</h3>
              <p>Quota in Self-Help Group loans</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: 'var(--primary-purple)' }}>30%</h3>
              <p>Reservation in government jobs (many states)</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ color: 'var(--primary-purple)' }}>100%</h3>
              <p>Priority in women-only bank branches</p>
            </div>
          </div>
        </section>

        {/* Financial Tips Section */}
        <section className="card">
          <h2>💡 Smart Financial Tips for Women</h2>
          <div className="feature-grid">
            <div>
              <h3>🎯 Emergency Fund Strategy</h3>
              <ul>
                <li>Build 6-12 months of expenses (higher than men due to career breaks)</li>
                <li>Keep in liquid funds or high-yield savings accounts</li>
                <li>Consider women-specific insurance plans</li>
              </ul>
            </div>
            <div>
              <h3>📈 Investment Approach</h3>
              <ul>
                <li>Start SIPs early to benefit from compounding</li>
                <li>Diversify across equity, debt, and gold</li>
                <li>Use women-centric mutual fund schemes</li>
              </ul>
            </div>
            <div>
              <h3>🏠 Property Investment</h3>
              <ul>
                <li>Take advantage of lower stamp duty for women</li>
                <li>Consider joint ownership for tax benefits</li>
                <li>Explore women-only housing societies</li>
              </ul>
            </div>
            <div>
              <h3>💼 Career & Salary</h3>
              <ul>
                <li>Negotiate salary citing market standards</li>
                <li>Plan for maternity leave financial impact</li>
                <li>Build multiple income streams</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Tax Benefits Section */}
        <section className="card gradient">
          <h2>💸 Special Tax Benefits for Women</h2>
          <div className="feature-grid">
            <div className="government-scheme" style={{ background: 'rgba(255,255,255,0.9)', color: 'var(--gray-800)' }}>
              <div className="scheme-title">📋 Section 80C Benefits</div>
              <p>Additional deductions for women taxpayers</p>
              <div className="scheme-benefit">✨ Higher limit for certain investments</div>
            </div>
            <div className="government-scheme" style={{ background: 'rgba(255,255,255,0.9)', color: 'var(--gray-800)' }}>
              <div className="scheme-title">🏠 Property Tax Benefits</div>
              <p>Reduced stamp duty and registration charges</p>
              <div className="scheme-benefit">✨ Up to 2% reduction in stamp duty</div>
            </div>
            <div className="government-scheme" style={{ background: 'rgba(255,255,255,0.9)', color: 'var(--gray-800)' }}>
              <div className="scheme-title">💰 Business Tax Incentives</div>
              <p>Special deductions for women entrepreneurs</p>
              <div className="scheme-benefit">✨ Additional depreciation benefits</div>
            </div>
          </div>
        </section>

        {/* Resources Section */}
        <section className="card">
          <h2>📚 Essential Resources</h2>
          <div className="feature-grid">
            <div>
              <h3>🏛️ Government Portals</h3>
              <ul>
                <li><a href="https://www.india.gov.in/topics/women-and-child-development" target="_blank" rel="noreferrer">Women & Child Development</a></li>
                <li><a href="https://www.mudra.org.in/" target="_blank" rel="noreferrer">MUDRA Yojana Portal</a></li>
                <li><a href="https://pmaymis.gov.in/" target="_blank" rel="noreferrer">PM Awas Yojana</a></li>
              </ul>
            </div>
            <div>
              <h3>💼 Financial Education</h3>
              <ul>
                <li><a href="https://www.womensworldbanking.org" target="_blank" rel="noreferrer">Women's World Banking</a></li>
                <li><a href="https://www.investopedia.com/personal-finance-4689743" target="_blank" rel="noreferrer">Investopedia Personal Finance</a></li>
                <li><a href="https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=15&smid=0" target="_blank" rel="noreferrer">SEBI Investor Education</a></li>
              </ul>
            </div>
            <div>
              <h3>🤝 Support Networks</h3>
              <ul>
                <li><a href="https://www.fiwe.org/" target="_blank" rel="noreferrer">Forum for Women Entrepreneurs</a></li>
                <li><a href="https://www.sewa.org/" target="_blank" rel="noreferrer">SEWA (Self Employed Women's Association)</a></li>
                <li><a href="https://www.womenentrepreneursindia.com/" target="_blank" rel="noreferrer">Women Entrepreneurs India</a></li>
              </ul>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section style={{ textAlign: 'center', padding: '40px 0' }}>
          <h2 className="text-gradient">Ready to Claim Your Financial Benefits?</h2>
          <p style={{ marginBottom: '24px', fontSize: '1.1rem' }}>
            Don't let these opportunities pass by. Start your financial empowerment journey today!
          </p>
          <div className="flex gap-4 justify-center">
            <a href="/chatbot" className="btn women-special">💬 Ask Our AI Assistant</a>
            <a href="/budget" className="btn primary">📊 Plan Your Budget</a>
          </div>
        </section>

      </div>
    </>
  );
}
