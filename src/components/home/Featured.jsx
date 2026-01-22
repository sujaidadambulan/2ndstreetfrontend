import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import img1 from '../../assets/f1.jfif';
import img2 from '../../assets/f2.jfif';
import img3 from '../../assets/f3.jfif';
import './Featured.css';

const Featured = () => {
    return (
        <section className="featured-section">
            <div className="container">
                <div className="featured-header">
                    <motion.h2
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.8 }}
                    >
                        Redefining Luxury<br />For The Modern Minimalist
                    </motion.h2>
                </div>

                <div className="featured-grid">
                    <motion.div
                        className="featured-item large"
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >
                        <img src={img1} alt="Minimalist Style" />
                        <div className="featured-info">
                            <h3>The Monochrome Edit</h3>
                            <Link to="/shop">Shop Now</Link>
                        </div>
                    </motion.div>

                    <div className="featured-column">
                        <motion.div
                            className="featured-item"
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            <img src={img2} alt="Accessories" />
                            <div className="featured-info">
                                <h3>Accessories</h3>
                                <Link to="/shop">Explore</Link>
                            </div>
                        </motion.div>

                        <motion.div
                            className="featured-item"
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.4 }}
                        >
                            <img src={img3} alt="New Arrivals" />
                            <div className="featured-info">
                                <h3>New Arrivals</h3>
                                <Link to="/shop">View All</Link>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Featured;
