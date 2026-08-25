import React from 'react';
import { Link } from 'react-router-dom';
import { Card, Button, Space, Divider } from 'antd';
import { RocketOutlined, CheckCircleOutlined, TrophyOutlined, LineChartOutlined } from '@ant-design/icons';
import './Home.css';

function Home() {
    return (
        <div className="home-container">
            <div className="hero-section">
                <h1 className="hero-title">GEX–AMT Auction Model</h1>
                <p className="hero-subtitle">
                    Систематическая торговля NQ/MNQ на основе интеграции GEX, AMT, Volume Profile, ORB/IB и Order Flow
                </p>
                <Link to="/trading">
                    <Button type="primary" size="large" icon={<RocketOutlined />}>
                        Перейти к торговой системе
                    </Button>
                </Link>
            </div>

            <Divider />

            <div className="features-section">
                <h2>Философия системы</h2>
                <div className="philosophy-box">
                    <p className="philosophy-text">
                        <strong>GEX, AMT, Volume Profile, ORB/IB</strong> создают <span className="highlight">CONTEXT</span> и <span className="highlight">LOCATION</span>
                    </p>
                    <p className="philosophy-text">
                        <strong>Order Flow</strong> даёт <span className="highlight">TRIGGER</span>
                    </p>
                </div>

                <div className="features-grid">
                    <Card className="feature-card">
                        <LineChartOutlined className="feature-icon" />
                        <h3>Иерархия решений</h3>
                        <p>GEX → AMT → Profile → ORB/IB → Order Flow</p>
                        <p className="feature-detail">Где? Что? Как? Когда?</p>
                    </Card>

                    <Card className="feature-card">
                        <CheckCircleOutlined className="feature-icon" />
                        <h3>Система оценки</h3>
                        <p>6 критериев для оценки качества сетапа</p>
                        <p className="feature-detail">A+ (5-6) • A (4) • B (≤3)</p>
                    </Card>

                    <Card className="feature-card">
                        <TrophyOutlined className="feature-icon" />
                        <h3>Дисциплина</h3>
                        <p>Одна высококачественная сделка в день</p>
                        <p className="feature-detail">Риск: $200 • Цель: $400</p>
                    </Card>
                </div>
            </div>

            <Divider />

            <div className="setups-section">
                <h2>Два основных сетапа</h2>
                <div className="setups-grid">
                    <Card className="setup-card" title="Setup #1: Failed Auction">
                        <ol>
                            <li>Цена пробивает уровень</li>
                            <li>Агрессивный объём</li>
                            <li>Нет продолжения движения</li>
                            <li>Absorption появляется</li>
                            <li>Возврат под/над уровень</li>
                            <li><strong>ВХОД</strong></li>
                        </ol>
                    </Card>

                    <Card className="setup-card" title="Setup #2: Acceptance + Retest">
                        <ol>
                            <li>Цена принимается за уровнем</li>
                            <li>Возврат к уровню</li>
                            <li>Уровень держится</li>
                            <li>Order Flow подтверждает</li>
                            <li><strong>ВХОД</strong></li>
                        </ol>
                    </Card>
                </div>
            </div>

            <Divider />

            <div className="rules-section">
                <h2>Железные правила</h2>
                <Card className="rules-card">
                    <Space direction="vertical" size="large" style={{ width: '100%' }}>
                        <div>
                            <h4>⏰ 08:45–09:20 NY</h4>
                            <p>Только подготовка карты. NO TRADES.</p>
                        </div>
                        <div>
                            <h4>🎯 Одна сделка в день</h4>
                            <p>WIN (+$400) → закрыть платформу</p>
                            <p>LOSS (-$200) → закрыть платформу</p>
                        </div>
                        <div>
                            <h4>🚫 Никогда не входить в середине</h4>
                            <p>Только на экстремумах: VAH/VAL/LVN/GEX/ONH/ONL</p>
                        </div>
                        <div>
                            <h4>📊 Order Flow обязателен</h4>
                            <p>Без absorption/delta/trapped traders → NO TRADE</p>
                        </div>
                    </Space>
                </Card>
            </div>

            <div className="cta-section">
                <Link to="/trading">
                    <Button type="primary" size="large" icon={<RocketOutlined />}>
                        Начать торговлю
                    </Button>
                </Link>
            </div>
        </div>
    );
}

export default Home;
