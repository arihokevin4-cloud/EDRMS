import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="app-footer">
            <div className="footer-glow"></div>
            <div className="footer-container">
                {/* Brand Column */}
                <div className="footer-brand">
                    <div className="footer-logo-row">
                        <img src="/images/brand/logo.png" alt="EDRMS" className="footer-logo-img" />
                        <span className="footer-brand-name">EDRMS</span>
                    </div>
                    <p className="footer-tagline">
                        Uganda's intelligent egg donor-recipient matching platform, powered by MCDA.
                    </p>
                </div>

                {/* Quick Links */}
                <div className="footer-links-group">
                    <h4 className="footer-heading">Platform</h4>
                    <ul className="footer-links">
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/login">Login</Link></li>
                        <li><Link to="/register">Register</Link></li>
                    </ul>
                </div>

                {/* Info Column */}
                <div className="footer-links-group">
                    <h4 className="footer-heading">Resources</h4>
                    <ul className="footer-links">
                        <li><a href="#privacy">Privacy Policy</a></li>
                        <li><a href="#terms">Terms of Service</a></li>
                        <li><a href="#support">Support</a></li>
                    </ul>
                </div>

                {/* Contact Column */}
                <div className="footer-links-group">
                    <h4 className="footer-heading">Contact</h4>
                    <ul className="footer-links">
                        <li>📧 support@edrms.ug</li>
                        <li>📞 +256 700 000 000</li>
                        <li>📍 Kampala, Uganda</li>
                    </ul>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="footer-bottom">
                <p>&copy; {currentYear} EDRMS. All rights reserved.</p>
                <p className="footer-credit">Built with ❤️ for reproductive healthcare in Uganda</p>
            </div>
        </footer>
    );
}
