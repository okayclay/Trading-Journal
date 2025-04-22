async function grabAccountData()
{
	setAccountVariables();
	//do all api calls first
	grabALLTransactions();
	await delay(5000);
	GrabAccountInformation();
	GrabTradeHistory();	//most important!	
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
	buildTables();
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
	  console.log(oandaAccount);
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
}

function storeMoreValues()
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