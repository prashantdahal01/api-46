import React from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/images/logo.png"; 


const HeaderComponent: React.FC = () => {
  return (
    <header className="header-container">
      {/* Top Tagline */}
      <div className="top-tagline">
         The best solution you can get from our platform
      </div>

      {/* Main Header Content */}
      <div className="main-container">
        <div className="header-content">
          {/* Left: Logo and Navigation */}
          <div className="left-section">
            {/* Logo */}
            <div className="logo-container">
              <img
                src={logo}
                alt="Logo"
                className="logo-image"
              />
              <span className="brand-name">
                Prashant IT Solutions
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="desktop-nav">
              <a href="/home" className="nav-link group">
                Home
              </a>
              <a href="#" className="nav-link group">
                Category
              </a>
              <a href="#" className="nav-link group">
                Blog
              </a>
              <a href="#" className="nav-link group">
                Contact
              </a>
            </nav>
          </div>

          {/* Right: Auth Buttons */}
          <div className="right-section">
            <Link to="/login" className="login-btn">
              Login
            </Link>
            <Link to="/register" className="register-btn">
              Register
            </Link>
            
            {/* Mobile Menu Button */}
            <button className="mobile-menu-btn">
              <svg className="mobile-menu-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="mobile-nav">
          <nav className="mobile-nav-container">
            <a href="#" className="mobile-nav-link">
              Home
            </a>
            <a href="#" className="mobile-nav-link">
              Category
            </a>
            <a href="#" className="mobile-nav-link">
              Blog
            </a>
            <a href="#" className="mobile-nav-link">
              Contact
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default HeaderComponent;