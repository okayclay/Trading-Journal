// The username and password
// DO NOT store credentials in your JS file like this
let username;
let password;
let auth = btoa(`${username}:${password}`);
let token;

$(document).ready(function()
{
	assignEventHandlers();
});

function assignEventHandlers()
{
	const submitBtn = document.getElementById("submit");
  if(submitBtn) 
    submitBtn.addEventListener("click", function(event) {storeCredentials();});
  else
    console.log("Couldn't find submit button");
}

function storeCredentials()
{
  // Get the input element by its ID
  username = document.getElementById("uname").value;
  password = document.getElementById("psw").value;

  if(!username || !password) {
    alert("Please enter both username and password.");
    return;
  }
  else
  {
    console.log("Credentials stored successfully.");
    logIn();
  }
}

function logIn()
{
  // Authenticate (dummy API)
  fetch('https://auth.oanda.com/', {
    headers: {
      'Authorization': `Basic ${auth}`
    }
  }).then(function (response) {
    if (response.ok) {
      return response.json();
    }
    throw response;
  }).then(function (data) {
    token = data.access_token; // Assuming the API returns an access token
    console.log("Successfully logged in - Token received:", token);
    Response.redirect("Oanda/oandaPage.html");
  }).catch(function (error) {
    alert(error);
  });
}