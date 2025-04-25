import * as tradeScript from './trade.js';
const delay = ms => new Promise(res => setTimeout(res, ms));

const oandaAccount = new Object();
let balanceAmount = 0;
let totalTradeLength = 0;
let tradeIndex = 0;
let index = 0;

export function grabAccountData()
{
	setAccountVariables();
	//do all api calls first
	grabALLTransactions();
	GrabAccountInformation();
	GrabTradeHistory();	//most important!	

	//show finished product
	console.log(oandaAccount);
}

async function grabALLTransactions()
{
	fetch('https://api-fxpractice.oanda.com/v3/accounts/101-001-26119648-001/transactions/?from=2024-06-22T00:11:53.871960883Z', {
	  headers: {
		'Authorization': 'Bearer 82ee27471b816c6e08171a0085fc4c30-64edd7e625e10df5609a60b8b7018d8f'
	  }
	})
  .then(response => {
	if (response.ok) {
		return response.json(); // Parse the response data as JSON
	} else {
	  throw new Error('API request failed');
	}
  })
  .then(data => {
	loopThroughAllTransactions(data);
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}

function loopThroughAllTransactions(data)
{
	data.pages.forEach(function(item) 
	{
		grabSpecificTransactionPage(item);
	});
}

function grabSpecificTransactionPage(page)
{
	fetch(page, {
	  headers: {
		'Authorization': 'Bearer 82ee27471b816c6e08171a0085fc4c30-64edd7e625e10df5609a60b8b7018d8f'
	  }
	})
  .then(response => {
	if (response.ok) {
		return response.json(); // Parse the response data as JSON
	} else {
	  throw new Error('API request failed');
	}
  })
  .then(data => {
	  findHighest(data.transactions);
	  filterTransactionTypes(data.transactions);
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}

function GrabTradeHistory() 
{
	fetch('https://api-fxpractice.oanda.com/v3/accounts/101-001-26119648-001/trades?state=CLOSED', {
	  headers: {
		'Authorization': 'Bearer 82ee27471b816c6e08171a0085fc4c30-64edd7e625e10df5609a60b8b7018d8f'
	  }
	})
  .then(response => {
	if (response.ok) {
		return response.json(); // Parse the response data as JSON
	} else {
	  throw new Error('API request failed');
	}
  })
  .then(data => {
	// Process the response data here
	oandaAccount.lastTransactionID = data.lastTransactionID;
	oandaAccount.trades = data.trades;
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}
    
function GrabAccountInformation()
{
	fetch('https://api-fxpractice.oanda.com/v3/accounts/101-001-26119648-001/', {
	  headers: {
		'Authorization': 'Bearer 82ee27471b816c6e08171a0085fc4c30-64edd7e625e10df5609a60b8b7018d8f'
	  }
	})
  .then(response => {
	if (response.ok) {
		return response.json(); // Parse the response data as JSON
	} else {
	  throw new Error('API request failed');
	}
  })
  .then(data => {
	  oandaAccount.basics = data.account;
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}

function filterTransactionTypes(data)
{
	for (const trade of data) //loop through trades
	{
		switch(trade.type)
		{
			case "ORDER_FILL": 		saveClosedTrades(trade); 	break;
			case "TRANSFER_FUNDS" :	addUpTransfers(trade);		break;
			default:											break;
		}
	}
}

function setAccountVariables()
{
	oandaAccount.symbols = [];
	
	oandaAccount.bestProfit = 0;
	oandaAccount.worstLoss = 0;
	
	oandaAccount.mostPips = 0;
	oandaAccount.worstPips = 0;
	
	oandaAccount.transactions = [];

	balanceAmount = oandaAccount.initialBalance = 100000;	//TODO: hard code this for now, but circle back
	oandaAccount.Highest = 0;	//the most profit I've had in the account at once
	
	oandaAccount.deposits = 0;
	oandaAccount.withdrawals = 0;
	
	oandaAccount.TradesWon = 0;

	oandaAccount.temp = [];	//will hold trades until its perfect
}

export function storeMoreValues()
{
	oandaAccount.totalTrades = oandaAccount.trades.length;
	oandaAccount.TradesWon = getLongsWon() + getShortsWon();
}

function getLongsWon()
{
	let num = 0;
	oandaAccount.symbols.forEach(function(item) 
	{
		num += item.longsWon;
	});
	return num;
}

function getShortsWon()
{
	let num = 0;
	oandaAccount.symbols.forEach(function(item) 
	{
		num += item.shortsWon;
	});
	return num;
}

function setBestWorstTrade(num)
{
	if(num > oandaAccount.bestProfit)
	{
		oandaAccount.bestProfit = num;
	}
	else if (num < oandaAccount.worstLoss)
	{
		oandaAccount.worstLoss = num;
	}
}

function findHighest(data)
{
	for (const trade of data) //loop through trades
	{
		if(trade.accountBalance && trade.accountBalance > balanceAmount)	//we love a null check
		{
			balanceAmount = trade.accountBalance;
		}
	}
	//then at the end subtract the initial account Balance from this to get the Profit
	if( (oandaAccount.Highest + oandaAccount.initialBalance) < balanceAmount)	//to avoid multiple subtracts
	{
		oandaAccount.Highest = balanceAmount - oandaAccount.initialBalance;
	}
}

function getAvgTradeDuration()
{
    var x = totalTradeLength / oandaAccount.totalTrades;
    return convertDuration(x);
}

export function getTrades() { return oandaAccount.trades; }

function saveClosedTrades(trade)
{ 
	//console.log(trade)
	if(trade.tradesClosed)
	{
		//console.log("Close trade: " + trade.tradesClosed[0].tradeID);
		let t = findTrade(trade.tradesClosed[0].tradeID);	//find the trade that was closed
		//console.log(t);
		if(t != null)
		{
		//	console.log("Trade was found");
			t.closeTrade(trade.price, trade.time, trade.units);	//close the trade
			//t.closeTrade(trade.price, trade.time, trade.units);	//close the trade
		//	console.log(t);
		}
		else 
		{
		//	console.log("Trade was not found: "+ trade.tradesClosed[0].tradeID);
		}
	}
	else if (trade.tradeOpened)
	{
		//console.log("Open new trade with ID: " + trade.id);
		//this is where we use the new TradeClass
		let x = new tradeScript.TradeClass(trade.accountID, trade.instrument, trade.id, trade.price, trade.time, trade.units);
		oandaAccount.temp[index] = x;
		index++;
	}
}

function addUpTransfers(transfer)
{
	if(transfer.amount > 0)	//deposit
	{
		oandaAccount.deposits += transfer.amount;
	}
	else
	{
		//withdrawal
		oandaAccount.withdrawals -= transfer.amount;
	}
}

function findTrade(id)
{
	for (let i = 0; i < oandaAccount.temp.length; i++) 
	{
		if(oandaAccount.temp[i].id == id)
		{
			return oandaAccount.temp[i];
		}
	}
	return null;
}