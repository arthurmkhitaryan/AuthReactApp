import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu } from 'antd';
import { HomeOutlined, LineChartOutlined, UserOutlined, LoginOutlined } from '@ant-design/icons';
import './Navigation.css';

function Navigation() {
    const location = useLocation();
    
    const menuItems = [
        {
            key: '/',
            icon: <HomeOutlined />,
            label: <Link to="/">Главная</Link>,
        },
        {
            key: '/trading',
            icon: <LineChartOutlined />,
            label: <Link to="/trading">Торговая система</Link>,
        },
        {
            key: '/profile',
            icon: <UserOutlined />,
            label: <Link to="/profile">Профиль</Link>,
        },
        {
            key: '/login',
            icon: <LoginOutlined />,
            label: <Link to="/login">Вход</Link>,
        },
    ];
    
    return (
        <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={menuItems}
            className="main-navigation"
        />
    );
}

export default Navigation;
