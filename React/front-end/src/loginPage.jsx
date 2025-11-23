import {useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

export default function LoginPage()
{
    const[email, setEmail] = useState("");
    const[password, setPassword] = useState("");
    const navigate = useNavigate();
    const auth = getAuth();
    const [error, setError] = useState('');

    const navigateToDashboard = ();

    async function logIn()
    {
        try
        {
            await signInWithEmailAndPassword(auth, email, password);
            navigate('/dashboard')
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
            value={email}
            onChange={e => setEmail(e.target.value)}/>
        <input type="text" placeholder="Ypur password" type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}/>
        <button text="Login" onClick={logIn}/>
        <Link to='/create-account'>Create an Account</Link>
        </>
    )
}