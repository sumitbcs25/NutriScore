
import "./home.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

function Home() {
    const [backendStatus, setBackendStatus] = useState("checking");

    useEffect(() => {
        const checkBackend = async () => {
            try {
                await API.get("/health");
                setBackendStatus("connected");
            } catch (error) {
                setBackendStatus("disconnected");
            }
        };

        checkBackend();
    }, []);

    return (
        <div className="home">

            {/* NAVBAR */}
            <nav className="home-navbar">
                <Link to="/" className="home-logo">
                    <span className="logo-icon">🥗</span>
                    <span>NutriScore</span>
                </Link>

                <div className="home-nav-links">
                    <Link to="/">Home</Link>
                    <a href="#features">Explore</a>
                    <a href="#about">About</a>
                </div>

                <Link to="/food-search" className="nav-button">
                    Get Started
                </Link>
            </nav>

            {/* HERO SECTION */}
            <section className="hero">
                <div className="hero-content">
                    <span className="hero-label">
                        EAT SMARTER. LIVE HEALTHIER.
                    </span>

                    <h1>
                        Know Your Food.
                        <br />
                        <span>Improve Your Health.</span>
                    </h1>

                    <p>
                        Discover the nutritional value of your food,
                        understand its health rating, and make better
                        choices every day with NutriScore.
                    </p>

                    <Link to="/food-search" className="hero-button">
                        <span>🔍</span>
                        Search Your Food
                        <span>→</span>
                    </Link>

                    <div className="backend-status">
                        <span
                            className={`status-dot ${backendStatus}`}
                        ></span>

                        {backendStatus === "checking" &&
                            "Checking backend connection..."}

                        {backendStatus === "connected" &&
                            "Backend Connected Successfully"}

                        {backendStatus === "disconnected" &&
                            "Backend Not Connected"}
                    </div>
                </div>

                <div className="hero-decoration">
                    <div className="hero-circle">
                        <span>🥑</span>
                    </div>
                    <span className="floating-food food-one">🍎</span>
                    <span className="floating-food food-two">🥦</span>
                    <span className="floating-food food-three">🍊</span>
                </div>
            </section>

            {/* FEATURES */}
            <section className="features-section" id="features">
                <div className="section-heading">
                    <span>WHAT YOU CAN DO</span>
                    <h2>Explore NutriScore</h2>
                    <p>
                        Everything you need to understand what you eat.
                    </p>
                </div>

                <div className="features">

                    {/* FOOD SEARCH */}
                    <Link
                        to="/food-search"
                        className="feature-card feature-card-link"
                    >
                        <div className="feature-icon">🔍</div>

                        <h2>Food Search</h2>

                        <p>
                            Search for Indian dishes, packaged foods,
                            fruits and vegetables to discover their
                            nutritional information.
                        </p>

                        <span className="feature-arrow">
                            Explore foods →
                        </span>
                    </Link>

                    {/* CALORIE TRACKER */}
                    <Link
                        to="/calorie-tracker"
                        className="feature-card feature-card-link"
                    >
                        <div className="feature-icon">📊</div>

                        <h2>Calorie Tracker</h2>

                        <p>
                            Track your daily calorie intake, monitor
                            protein, carbohydrates and fats, and
                            understand your eating habits.
                        </p>

                        <span className="feature-arrow">
                            Track calories →
                        </span>
                    </Link>

                </div>
            </section>

            {/* ABOUT SECTION */}
            <section className="about-section" id="about">
                <div className="about-content">
                    <span className="about-label">
                        ABOUT NUTRISCORE
                    </span>

                    <h2>
                        Making Healthy Eating
                        <br />
                        <span>Simple and Understandable.</span>
                    </h2>

                    <p>
                        NutriScore is a food nutrition and health-rating
                        application designed to help people make informed
                        food choices. It provides nutritional information
                        and an easy-to-understand health rating for
                        different types of food, including Indian
                        homemade dishes, packaged products, fruits and
                        vegetables.
                    </p>

                    <Link
                        to="/food-search"
                        className="about-button"
                    >
                        Explore Food Search →
                    </Link>
                </div>

                <div className="about-decoration">🥗</div>
            </section>

            {/* FOOTER */}
            <footer className="home-footer">
                <Link to="/" className="footer-logo">
                    🥗 NutriScore
                </Link>

                <p>
                    Understand your food. Make healthier choices.
                </p>

                <span>
                    © 2026 NutriScore. All rights reserved.
                </span>
            </footer>

        </div>
    );
}

export default Home;
