import * as tradeScript from './trade.js';
const delay = ms => new Promise(res => setTimeout(res, ms));

export const oandaAccount = new Object();
let balanceAmount = 0;
let totalTradeLength = 0;
let index = 0;

let globalIndex = 0;

export async function grabAccountData()
{
	setAccountVariables();
	//do all api calls first
	grabALLTransactions();
	GrabAccountInformation();
	await delay(5000);
	oandaAccount.trades.sort((a, b) => a.id - b.id);	//sort trades by ID
	oandaAccount.trades.reverse();	//reverse the order to be from newest to oldest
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
			case "ORDER_FILL": 		saveTrades(trade); 		break;
			case "TRANSFER_FUNDS" :	addUpTransfers(trade);	break;
			case "STOP_LOSS_ORDER": populateSL(trade);		break;
			case "TAKE_PROFIT_ORDER": populateTP(trade); 	break;
			default:										break;
		}
	}
}

function setAccountVariables()
{
	oandaAccount.symbols = [];
	
	oandaAccount.bestProfit = 0;
	oandaAccount.worstLoss = 0;

	oandaAccount.totalProfits = 0;	//amount of money made
	oandaAccount.totalLosses = 0;	//amount of money lost
	
	oandaAccount.mostPips = 0;
	oandaAccount.worstPips = 0;

	balanceAmount = oandaAccount.initialBalance = 100000;	//TODO: hard code this for now, but circle back
	oandaAccount.Highest = 0;	//the most profit I've had in the account at once
	
	oandaAccount.deposits = 0;
	oandaAccount.withdrawals = 0;
	
	oandaAccount.TradesWon = 0;

	oandaAccount.trades = [];

	oandaAccount.totalTradeDuration = 0;
}

export function storeMoreValues()
{
	oandaAccount.totalTrades = oandaAccount.trades.length;
	oandaAccount.TradesWon = getLongsWon() + getShortsWon();
}

export function getLongsWon()
{
	let num = 0;
	oandaAccount.symbols.forEach(function(item) 
	{
		num += item.longsWon;
	});
	return num;
}

export function getShortsWon()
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

function setPipStats(pips, profit)
{	
	if(parseFloat(profit) < 0)
	{
		if(pips > oandaAccount.worstPips)
			oandaAccount.worstPips = pips;
	}
	else
	{
		if(pips > oandaAccount.mostPips)
			oandaAccount.mostPips = pips;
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

export function getAvgTradeDuration()
{
    var x = totalTradeLength / oandaAccount.totalTrades;
    return tradeScript.convertDuration(x);
}

function saveTrades(trade)
{
	if(trade.tradesClosed)
	{
		let t = findTrade(trade.tradesClosed[0].tradeID);	//find the trade that was closed
		if(t != null)
		{
			t.closeTrade(trade.price, trade.time, trade.tradesClosed[0].realizedPL);
			updateAccountStats(t);	//update the account stats
			setPipStats(parseFloat(t.pips), t.profit);	//update the pip stats
			oandaAccount.totalTradeDuration += tradeScript.setTradeDuration(t);	//update the total trade duration
		}
	}
	else if (trade.tradeOpened)
	{
		//this is where we use the new TradeClass
		let x = new tradeScript.TradeClass(trade.accountID, trade.instrument, trade.id, trade.price, trade.time, trade.units);
		oandaAccount.trades[index] = x;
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
	for (let i = 0; i < oandaAccount.trades.length; i++) 
	{
		if(oandaAccount.trades[i].id == id)
		{
			return oandaAccount.trades[i];
		}
	}
	return null;
}

function updateAccountStats(trade)
{
	let found = false;
	
	if(newSymbol(trade.instrument))
		globalIndex++;
	
	oandaAccount.symbols.forEach(function(item) 
	{
		if(item.name == trade.instrument)
		{
			found = true;
			let profit = parseFloat(trade.profit);
			let pips = parseFloat(trade.pips);
			
			//update trade data in the account object
			if(trade.action == "BUY")
			{
				// update long info
				item.longsTotal++;
				item.longsProfit += profit;
				
				if(trade.profit > 0)
				{
					item.longsWon++;		
					oandaAccount.totalProfits += profit;
					item.longPips += pips;
				}
				else
				{
					oandaAccount.totalLosses += profit;
					item.longPips -= pips;
				}		
			}
			else
			{
				//update short info
				item.shortsTotal++;
				item.shortsProfit += profit;
				
				if(trade.profit > 0)
				{
					item.shortsWon++;
					oandaAccount.totalProfits += profit;
					item.shortPips += pips;
				}
				else
				{
					oandaAccount.totalLosses += profit;
					item.shortPips -= pips;
				}
			}
			setBestWorstTrade(profit);	//update the best and worst trades
			item.totalTrades++;
			return;
		}
	});
	
	if(!found)
		newSymbol(globalIndex, obj.instrument);	
}

function newSymbol(name)
{	
	let valid = true;
	if(oandaAccount.symbols.length > 0)
	{
		oandaAccount.symbols.forEach(function(item) 
		{
			if(item.name == name)
				valid = false;
		});
	}

	if(valid)
	{
		let instrument = new Object();
		instrument.name = name;
		instrument.totalTrades = 0;
		
		instrument.shortsTotal = 0;
		instrument.longsTotal = 0;
		
		instrument.longsWon = 0;
		instrument.shortsWon = 0;
		
		instrument.longsProfit = 0;
		instrument.shortsProfit = 0;

		instrument.longPips = 0;
		instrument.shortPips = 0;
		
		oandaAccount.symbols[globalIndex] = instrument;
		return true;
	}
	return false;
}

export function removeTrade(trade)
{
	let index = 0;
	for(const trade in oandaAccount.trades)
	{
		if(trade.id == trade.id)
		{
			oandaAccount.trades.splice(index, 1);	//remove the trade from the array
			return true;
		}
		index++;
	}
	return false;
}

function populateSL(trade)
{
	let t = findTrade(trade.tradeID);	//find the trade that was closed
	if(t != null)
	{
		t.setStopLoss(trade.price, trade.time);	//set the stop loss for the trade
	}
}

function populateTP(trade)
{
	let t = findTrade(trade.tradeID);	//find the trade that was closed
	if(t != null)
	{
		t.setTakeProfit(trade.price, trade.time);	//set the take profit for the trade
	}
}