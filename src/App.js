import './App.css';
import 'antd/dist/antd.css';
import { Route } from "react-router-dom";
import Login from "./views/auth/Login";
import Register from "./views/auth/Register";
import Profile from "./views/profile/Profile";
import TradingDashboard from "./views/trading/TradingDashboard";
import Home from "./views/Home";
import Navigation from "./components/Navigation";

function App() {

    return (
        <div className="App">
            <Navigation />
            <div className="app-wrapper">
                <Route exact path="/" component={Home}/>
                <Route path="/trading" component={TradingDashboard}/>
                <Route path="/login" component={Login}/>
                <Route path="/register" component={Register}/>
                <Route path="/profile" component={Profile}/>
            </div>
        </div>
    );
}

export default App;
