import React from 'react';
import { Github, Twitter, Linkedin, Command } from 'lucide-react';
import '../styles/Footer.css';

const Footer = () => {
    return (
        <footer className="site-footer-simple">
            <div className="footer-container-simple">

                {/* Brand Side */}
                <div className="footer-brand-simple">
                    <div className="logo-simple">
                        <Command size={18} />
                        <span>ThinkFlow</span>
                    </div>
                    <p>&copy; {new Date().getFullYear()} ThinkFlow Inc.</p>
                </div>

                {/* Links Side */}
                <div className="footer-links-simple">
                    <a href="#features">Features</a>
                    <a href="#focus">Focus</a>
                    <a href="#pricing">Pricing</a>
                    <span className="divider">/</span>
                    <a href="#">Privacy</a>
                    <a href="#">Terms</a>
                </div>

                {/* Social Side */}
                <div className="footer-social-simple">
                    <a href="#" aria-label="Twitter"><Twitter size={16} /></a>
                    <a href="#" aria-label="GitHub"><Github size={16} /></a>
                    <a href="#" aria-label="LinkedIn"><Linkedin size={16} /></a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
