import {useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import '../styles/Pages.css'

export default function LoginPage()
{
    const[email, setEmail] = useState("");
    const[password, setPassword] = useState("");
    const navigate = useNavigate();
    const auth = getAuth();
    const [error, setError] = useState('');

    async function logIn()
    {
        try
        {
            await signInWithEmailAndPassword(auth, email, password);
            navigate('/dashboard');
        }
        catch(e)
        {
            setError(e.message);
        }
    }

    return (
        <>
        <h1>Login Page</h1>
        {error && <p>{error}</p>}
        <input type="text" placeholder="Your email"
            value={email} className="my-input"
            onChange={e => setEmail(e.target.value)}/>
        <input placeholder="Your password" type="password"
            value={password}  className="my-input"
            onChange={e => setPassword(e.target.value)}/>
        <button onClick={logIn} className="my-button">Log In</button>
        <Link to='/create-account'>Create an Account</Link>
        </>
    )
}