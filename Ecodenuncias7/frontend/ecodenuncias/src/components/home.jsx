import React from "react";
import { Link } from "react-router-dom";

const Home = () => {
    return (
        <div>
            <div>
                <Link to={"/"}>
                    <span>Home</span>
                </Link>
            </div>
            <div>
                <Link to={"/register"}>
                    <span>Register</span>
                </Link>
            </div>
            <div>
                <Link to={"/login"}>
                    <span>Login</span>
                </Link>
            </div>
        </div>
    );
}

export default Home;