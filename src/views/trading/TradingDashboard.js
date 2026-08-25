import React, { useState, useEffect } from 'react';
import { Card, Checkbox, Tag, Button, Space, Divider, message, Modal, Input, Select, DatePicker, Table } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, TrophyOutlined, WarningOutlined, HistoryOutlined } from '@ant-design/icons';
import './css/TradingDashboard.css';
import moment from 'moment';

const { TextArea } = Input;
const { Option } = Select;

function TradingDashboard() {
    const [currentDate, setCurrentDate] = useState(moment().format('YYYY-MM-DD'));
    
    // Pre-market checklist state
    const [preMarketLevels, setPreMarketLevels] = useState({
        pdh: false,
        pdl: false,
        vah: false,
        val: false,
        poc: false,
        hvn: false,
        lvn: false,
        onh: false,
        onl: false,
        vwap: false,
        gexCallWall: false,
        gexPutWall: false,
        gammaFlip: false,
        zeroGamma: false,
        gexLevels: false,
    });

    // AMT Context
    const [amtContext, setAmtContext] = useState('');
    
    // Session structure
    const [sessionStructure, setSessionStructure] = useState({
        orHigh: false,
        orLow: false,
        ibHigh: false,
        ibLow: false,
    });

    // Setup scoring
    const [setupScore, setSetupScore] = useState({
        amtContext: false,
        volumeProfile: false,
        gexLevel: false,
        orIbLevel: false,
        orderFlow: false,
        trappedTraders: false,
    });

    // Trade details
    const [tradeDirection, setTradeDirection] = useState('');
    const [tradeNotes, setTradeNotes] = useState('');
    const [tradeResult, setTradeResult] = useState('');
    const [tradePnL, setTradePnL] = useState('');

    // Modals
    const [showJournal, setShowJournal] = useState(false);
    const [tradeHistory, setTradeHistory] = useState([]);

    // Load data from localStorage on component mount
    useEffect(() => {
        loadTodayData();
        loadTradeHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentDate]);

    const loadTodayData = () => {
        const savedData = localStorage.getItem(`trading_${currentDate}`);
        if (savedData) {
            const data = JSON.parse(savedData);
            setPreMarketLevels(data.preMarketLevels || {});
            setAmtContext(data.amtContext || '');
            setSessionStructure(data.sessionStructure || {});
            setSetupScore(data.setupScore || {});
            setTradeDirection(data.tradeDirection || '');
            setTradeNotes(data.tradeNotes || '');
            setTradeResult(data.tradeResult || '');
            setTradePnL(data.tradePnL || '');
        }
    };

    const loadTradeHistory = () => {
        const history = localStorage.getItem('trade_history');
        if (history) {
            setTradeHistory(JSON.parse(history));
        }
    };

    const saveData = () => {
        const data = {
            date: currentDate,
            preMarketLevels,
            amtContext,
            sessionStructure,
            setupScore,
            tradeDirection,
            tradeNotes,
            tradeResult,
            tradePnL,
        };
        localStorage.setItem(`trading_${currentDate}`, JSON.stringify(data));
        message.success('Данные сохранены');
    };

    const saveTrade = () => {
        if (!tradeDirection || !tradeResult || !tradePnL) {
            message.error('Заполните направление, результат и P&L');
            return;
        }

        const trade = {
            date: currentDate,
            direction: tradeDirection,
            result: tradeResult,
            pnl: parseFloat(tradePnL),
            score: calculateScore(),
            rating: getSetupRating(),
            notes: tradeNotes,
            amtContext,
        };

        const history = [...tradeHistory, trade];
        setTradeHistory(history);
        localStorage.setItem('trade_history', JSON.stringify(history));
        
        saveData();
        message.success('Сделка сохранена в журнал');
    };

    const resetDay = () => {
        Modal.confirm({
            title: 'Сбросить все данные?',
            content: 'Это действие нельзя отменить',
            okText: 'Да',
            cancelText: 'Отмена',
            onOk: () => {
                setPreMarketLevels({});
                setAmtContext('');
                setSessionStructure({});
                setSetupScore({});
                setTradeDirection('');
                setTradeNotes('');
                setTradeResult('');
                setTradePnL('');
                localStorage.removeItem(`trading_${currentDate}`);
                message.info('Данные сброшены');
            },
        });
    };

    const calculateScore = () => {
        return Object.values(setupScore).filter(Boolean).length;
    };

    const getSetupRating = () => {
        const score = calculateScore();
        if (score >= 5) return 'A+';
        if (score >= 4) return 'A';
        return 'B';
    };

    const getSetupColor = () => {
        const rating = getSetupRating();
        if (rating === 'A+') return 'success';
        if (rating === 'A') return 'warning';
        return 'default';
    };

    const canTrade = () => {
        const rating = getSetupRating();
        return rating === 'A+' || rating === 'A';
    };

    const preMarketComplete = () => {
        return Object.values(preMarketLevels).filter(Boolean).length >= 10;
    };

    const getStats = () => {
        const totalTrades = tradeHistory.length;
        const wins = tradeHistory.filter(t => t.result === 'WIN').length;
        const losses = tradeHistory.filter(t => t.result === 'LOSS').length;
        const totalPnL = tradeHistory.reduce((sum, t) => sum + t.pnl, 0);
        const winRate = totalTrades > 0 ? ((wins / totalTrades) * 100).toFixed(1) : 0;
        const avgWin = wins > 0 ? (tradeHistory.filter(t => t.result === 'WIN').reduce((sum, t) => sum + t.pnl, 0) / wins).toFixed(2) : 0;
        const avgLoss = losses > 0 ? (tradeHistory.filter(t => t.result === 'LOSS').reduce((sum, t) => sum + t.pnl, 0) / losses).toFixed(2) : 0;

        return { totalTrades, wins, losses, totalPnL, winRate, avgWin, avgLoss };
    };

    const stats = getStats();

    const columns = [
        {
            title: 'Дата',
            dataIndex: 'date',
            key: 'date',
            render: (date) => moment(date).format('DD.MM.YYYY'),
        },
        {
            title: 'Направление',
            dataIndex: 'direction',
            key: 'direction',
            render: (direction) => (
                <Tag color={direction === 'LONG' ? 'green' : 'red'}>{direction}</Tag>
            ),
        },
        {
            title: 'Рейтинг',
            dataIndex: 'rating',
            key: 'rating',
            render: (rating) => (
                <Tag color={rating === 'A+' ? 'success' : rating === 'A' ? 'warning' : 'default'}>
                    {rating}
                </Tag>
            ),
        },
        {
            title: 'Результат',
            dataIndex: 'result',
            key: 'result',
            render: (result) => (
                <Tag color={result === 'WIN' ? 'success' : 'error'}>{result}</Tag>
            ),
        },
        {
            title: 'P&L',
            dataIndex: 'pnl',
            key: 'pnl',
            render: (pnl) => (
                <span style={{ color: pnl > 0 ? 'green' : 'red', fontWeight: 'bold' }}>
                    ${pnl > 0 ? '+' : ''}{pnl}
                </span>
            ),
        },
        {
            title: 'Контекст AMT',
            dataIndex: 'amtContext',
            key: 'amtContext',
        },
    ];

    return (
        <div className="trading-dashboard">
            <div className="dashboard-header">
                <h1>GEX–AMT Auction Model</h1>
                <Space>
                    <DatePicker 
                        value={moment(currentDate)} 
                        onChange={(date) => setCurrentDate(date.format('YYYY-MM-DD'))}
                    />
                    <Button type="primary" icon={<HistoryOutlined />} onClick={() => setShowJournal(true)}>
                        Журнал сделок
                    </Button>
                </Space>
            </div>

            <div className="dashboard-stats">
                <Card className="stat-card">
                    <div className="stat-value">{stats.totalTrades}</div>
                    <div className="stat-label">Всего сделок</div>
                </Card>
                <Card className="stat-card">
                    <div className="stat-value" style={{ color: 'green' }}>{stats.wins}</div>
                    <div className="stat-label">Прибыльные</div>
                </Card>
                <Card className="stat-card">
                    <div className="stat-value" style={{ color: 'red' }}>{stats.losses}</div>
                    <div className="stat-label">Убыточные</div>
                </Card>
                <Card className="stat-card">
                    <div className="stat-value">{stats.winRate}%</div>
                    <div className="stat-label">Процент побед</div>
                </Card>
                <Card className="stat-card">
                    <div className="stat-value" style={{ color: stats.totalPnL > 0 ? 'green' : 'red' }}>
                        ${stats.totalPnL > 0 ? '+' : ''}{stats.totalPnL.toFixed(2)}
                    </div>
                    <div className="stat-label">Общий P&L</div>
                </Card>
            </div>

            <Divider />

            {/* Pre-Market Preparation */}
            <Card 
                title={
                    <Space>
                        <span>📊 Подготовка до открытия (08:45–09:20 NY)</span>
                        {preMarketComplete() && <CheckCircleOutlined style={{ color: 'green' }} />}
                    </Space>
                }
                className="section-card"
            >
                <div className="checklist-section">
                    <h3>Volume Profile Levels</h3>
                    <Space direction="vertical">
                        <Checkbox 
                            checked={preMarketLevels.pdh} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, pdh: e.target.checked})}
                        >
                            Previous Day High (PDH)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.pdl} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, pdl: e.target.checked})}
                        >
                            Previous Day Low (PDL)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.vah} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, vah: e.target.checked})}
                        >
                            Value Area High (VAH)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.val} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, val: e.target.checked})}
                        >
                            Value Area Low (VAL)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.poc} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, poc: e.target.checked})}
                        >
                            Point of Control (POC)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.hvn} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, hvn: e.target.checked})}
                        >
                            High Volume Nodes (HVN)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.lvn} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, lvn: e.target.checked})}
                        >
                            Low Volume Nodes (LVN)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.onh} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, onh: e.target.checked})}
                        >
                            Overnight High (ONH)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.onl} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, onl: e.target.checked})}
                        >
                            Overnight Low (ONL)
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.vwap} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, vwap: e.target.checked})}
                        >
                            VWAP
                        </Checkbox>
                    </Space>
                </div>

                <Divider />

                <div className="checklist-section">
                    <h3>GEX Levels (3–5 ключевых уровней)</h3>
                    <Space direction="vertical">
                        <Checkbox 
                            checked={preMarketLevels.gexCallWall} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, gexCallWall: e.target.checked})}
                        >
                            Major Call Wall
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.gexPutWall} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, gexPutWall: e.target.checked})}
                        >
                            Major Put Wall
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.gammaFlip} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, gammaFlip: e.target.checked})}
                        >
                            Gamma Flip
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.zeroGamma} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, zeroGamma: e.target.checked})}
                        >
                            Zero Gamma
                        </Checkbox>
                        <Checkbox 
                            checked={preMarketLevels.gexLevels} 
                            onChange={(e) => setPreMarketLevels({...preMarketLevels, gexLevels: e.target.checked})}
                        >
                            Крупные GEX levels
                        </Checkbox>
                    </Space>
                </div>
            </Card>

            {/* AMT Context */}
            <Card title="🎯 AMT Context — Режим рынка" className="section-card">
                <Select
                    style={{ width: '100%' }}
                    placeholder="Выберите режим рынка"
                    value={amtContext}
                    onChange={setAmtContext}
                >
                    <Option value="">Не определено</Option>
                    <Option value="BALANCE">BALANCE — Цена внутри Value</Option>
                    <Option value="IMBALANCE_UP">IMBALANCE UP — Acceptance выше VAH</Option>
                    <Option value="IMBALANCE_DOWN">IMBALANCE DOWN — Acceptance ниже VAL</Option>
                </Select>
                
                {amtContext === 'BALANCE' && (
                    <div className="amt-hint">
                        <WarningOutlined /> <strong>Стратегия:</strong> Buy low (VAL/LVN/ONL) / Sell high (VAH/LVN/ONH)
                    </div>
                )}
                {amtContext === 'IMBALANCE_UP' && (
                    <div className="amt-hint">
                        <WarningOutlined /> <strong>Стратегия:</strong> VAH = Support → Long setups
                    </div>
                )}
                {amtContext === 'IMBALANCE_DOWN' && (
                    <div className="amt-hint">
                        <WarningOutlined /> <strong>Стратегия:</strong> VAL = Resistance → Short setups
                    </div>
                )}
            </Card>

            {/* Session Structure */}
            <Card title="⏰ Структура сессии (09:30–10:30)" className="section-card">
                <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                        <strong>Opening Range (09:30–09:45):</strong>
                        <Space style={{ marginTop: 8 }}>
                            <Checkbox 
                                checked={sessionStructure.orHigh} 
                                onChange={(e) => setSessionStructure({...sessionStructure, orHigh: e.target.checked})}
                            >
                                OR High отмечен
                            </Checkbox>
                            <Checkbox 
                                checked={sessionStructure.orLow} 
                                onChange={(e) => setSessionStructure({...sessionStructure, orLow: e.target.checked})}
                            >
                                OR Low отмечен
                            </Checkbox>
                        </Space>
                    </div>
                    <div>
                        <strong>Initial Balance (09:30–10:30):</strong>
                        <Space style={{ marginTop: 8 }}>
                            <Checkbox 
                                checked={sessionStructure.ibHigh} 
                                onChange={(e) => setSessionStructure({...sessionStructure, ibHigh: e.target.checked})}
                            >
                                IB High отмечен
                            </Checkbox>
                            <Checkbox 
                                checked={sessionStructure.ibLow} 
                                onChange={(e) => setSessionStructure({...sessionStructure, ibLow: e.target.checked})}
                            >
                                IB Low отмечен
                            </Checkbox>
                        </Space>
                    </div>
                </Space>
            </Card>

            {/* Setup Scoring System */}
            <Card 
                title={
                    <Space>
                        <TrophyOutlined />
                        <span>Setup Scoring — {getSetupRating()}</span>
                        <Tag color={getSetupColor()}>{calculateScore()}/6 баллов</Tag>
                    </Space>
                }
                className="section-card setup-scoring"
            >
                <Space direction="vertical" style={{ width: '100%' }}>
                    <Checkbox 
                        checked={setupScore.amtContext} 
                        onChange={(e) => setSetupScore({...setupScore, amtContext: e.target.checked})}
                    >
                        <strong>+1</strong> HTF/AMT Context определён
                    </Checkbox>
                    <Checkbox 
                        checked={setupScore.volumeProfile} 
                        onChange={(e) => setSetupScore({...setupScore, volumeProfile: e.target.checked})}
                    >
                        <strong>+1</strong> Volume Profile level (VAH/VAL/POC/HVN/LVN)
                    </Checkbox>
                    <Checkbox 
                        checked={setupScore.gexLevel} 
                        onChange={(e) => setSetupScore({...setupScore, gexLevel: e.target.checked})}
                    >
                        <strong>+1</strong> GEX level совпадает
                    </Checkbox>
                    <Checkbox 
                        checked={setupScore.orIbLevel} 
                        onChange={(e) => setSetupScore({...setupScore, orIbLevel: e.target.checked})}
                    >
                        <strong>+1</strong> OR/IB level присутствует
                    </Checkbox>
                    <Checkbox 
                        checked={setupScore.orderFlow} 
                        onChange={(e) => setSetupScore({...setupScore, orderFlow: e.target.checked})}
                    >
                        <strong>+1</strong> Order Flow подтверждение (absorption/delta divergence)
                    </Checkbox>
                    <Checkbox 
                        checked={setupScore.trappedTraders} 
                        onChange={(e) => setSetupScore({...setupScore, trappedTraders: e.target.checked})}
                    >
                        <strong>+1</strong> Liquidity sweep / Trapped traders
                    </Checkbox>
                </Space>

                <Divider />

                <div className="setup-rating-rules">
                    <h4>Правила входа:</h4>
                    <ul>
                        <li><Tag color="success">A+ (5–6 баллов)</Tag> → Торговать можно, риск -$200 / цель +$400</li>
                        <li><Tag color="warning">A (4 балла)</Tag> → Только если очень чистый, риск -$100 / цель +$200</li>
                        <li><Tag color="default">B (≤3 балла)</Tag> → NO TRADE</li>
                    </ul>
                </div>

                {canTrade() ? (
                    <div className="trade-signal-go">
                        <CheckCircleOutlined style={{ fontSize: 24, color: 'green' }} />
                        <span>МОЖНО ТОРГОВАТЬ</span>
                    </div>
                ) : (
                    <div className="trade-signal-stop">
                        <CloseCircleOutlined style={{ fontSize: 24, color: 'red' }} />
                        <span>NO TRADE — недостаточно подтверждений</span>
                    </div>
                )}
            </Card>

            {/* Trade Execution */}
            <Card title="🎯 Выполнение сделки" className="section-card">
                <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                        <label><strong>Направление:</strong></label>
                        <Select
                            style={{ width: '100%', marginTop: 8 }}
                            placeholder="Выберите направление"
                            value={tradeDirection}
                            onChange={setTradeDirection}
                        >
                            <Option value="">Не выбрано</Option>
                            <Option value="LONG">LONG</Option>
                            <Option value="SHORT">SHORT</Option>
                        </Select>
                    </div>

                    <div>
                        <label><strong>Заметки о сделке:</strong></label>
                        <TextArea
                            rows={4}
                            placeholder="Setup, entry, levels, order flow observations..."
                            value={tradeNotes}
                            onChange={(e) => setTradeNotes(e.target.value)}
                            style={{ marginTop: 8 }}
                        />
                    </div>

                    <div>
                        <label><strong>Результат:</strong></label>
                        <Select
                            style={{ width: '100%', marginTop: 8 }}
                            placeholder="Выберите результат"
                            value={tradeResult}
                            onChange={setTradeResult}
                        >
                            <Option value="">Не завершена</Option>
                            <Option value="WIN">WIN</Option>
                            <Option value="LOSS">LOSS</Option>
                        </Select>
                    </div>

                    <div>
                        <label><strong>P&L:</strong></label>
                        <Input
                            type="number"
                            placeholder="+400 или -200"
                            value={tradePnL}
                            onChange={(e) => setTradePnL(e.target.value)}
                            style={{ marginTop: 8 }}
                        />
                    </div>
                </Space>
            </Card>

            {/* Action Buttons */}
            <div className="action-buttons">
                <Button type="primary" size="large" onClick={saveData}>
                    Сохранить данные
                </Button>
                <Button type="primary" size="large" onClick={saveTrade} disabled={!canTrade()}>
                    Сохранить сделку в журнал
                </Button>
                <Button danger size="large" onClick={resetDay}>
                    Сбросить день
                </Button>
            </div>

            {/* Trading Journal Modal */}
            <Modal
                title="📖 Журнал сделок"
                visible={showJournal}
                onCancel={() => setShowJournal(false)}
                width={1200}
                footer={null}
            >
                <Table 
                    dataSource={tradeHistory} 
                    columns={columns} 
                    rowKey={(record, index) => index}
                    pagination={{ pageSize: 10 }}
                />
            </Modal>

            {/* Daily Rules */}
            <Card title="⚖️ Железные правила дня" className="section-card rules-card">
                <ul>
                    <li><strong>08:45–09:20 NY:</strong> Только подготовка карты. NO TRADES.</li>
                    <li><strong>09:30:</strong> Открытие. Наблюдай за аукционом. NO TRADES.</li>
                    <li><strong>09:45–10:30:</strong> Ищи только Failed Auction или Acceptance + Retest.</li>
                    <li><strong>Первый A+ setup:</strong>
                        <ul>
                            <li>WIN (+$400) → закрой платформу</li>
                            <li>LOSS (-$200) → закрой платформу</li>
                        </ul>
                    </li>
                    <li><strong>НИКОГДА не входи в середине:</strong> только на экстремумах (VAH/VAL/LVN/GEX/ONH/ONL)</li>
                    <li><strong>Order Flow обязателен:</strong> без absorption/delta/trapped traders — NO TRADE</li>
                </ul>
            </Card>
        </div>
    );
}

export default TradingDashboard;
