import {useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import '../styles/Pages.css'

export default function CreateAccountPage()
{
    const[email, setEmail] = useState("");
    const[password, setPassword] = useState("");
    const[confirmPassword, setConfirmPassword] = useState("");
    const navigate = useNavigate();
    const auth = getAuth();
    const [error, setError] = useState('');

    async function createAccount()
    {
        if(password !== confirmPassword)
        {
            setError("Passwords do not match");
            return;
        }

        try
        {
            await createUserWithEmailAndPassword(auth, email, password);
            navigate('/dashboard');
        }
        catch(e)
        {
            setError(e.message);
        }
    }

    return (
        <>
        <h1>Create Account</h1>
        {error && <p>{error}</p>}
        <input type="text" placeholder="Your email"
            value={email} className="my-input"
            onChange={e => setEmail(e.target.value)}/>
        <input placeholder="Your password" type="password"
            value={password} className="my-input"
            onChange={e => setPassword(e.target.value)}/>
        <input placeholder="Confirm password" type="password"
            value={confirmPassword} className="my-input"
            onChange={e => setConfirmPassword(e.target.value)}/>
        <button onClick={createAccount} className="my-button">Create Account</button>
        <Link to='/login'>Log In</Link>
        </>
    )
}