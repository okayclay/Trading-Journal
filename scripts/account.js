import * as tradeScript from './trade.js';
const delay = ms => new Promise(res => setTimeout(res, ms));

export const accountInfo = new Object();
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
	accountInfo.trades.sort((a, b) => a.id - b.id);	//sort trades by ID
	accountInfo.trades.reverse();	//reverse the order to be from newest to oldest
	//show finished product
	console.log(accountInfo);
}

async function grabALLTransactions()
{
	fetch('https://api-fxpractice.oanda.com/v3/accounts/101-001-26119648-001/transactions/idrange?from=1069&to=2089', {
	  headers: {
		'Authorization': 'Bearer 7e4b43a75b75bf66f602df6c4f97315d-f4b947ecc6f1750130a91c07bc9c56ef'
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
	//console.log(data);
	loopThroughAllTransactions(data.transactions);	//loop through all transactions
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}

function loopThroughAllTransactions(data)
{
	data.forEach(function(item) 
	{
		//grabSpecificTransactionPage(item);
	  filterTransactionTypes(item);
	});
}

function grabSpecificTransactionPage(page)
{
	fetch(page, {
	  headers: {
		'Authorization': 'Bearer 7e4b43a75b75bf66f602df6c4f97315d-f4b947ecc6f1750130a91c07bc9c56ef'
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
	//  findHighest(data.transactions);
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
		'Authorization': 'Bearer 7e4b43a75b75bf66f602df6c4f97315d-f4b947ecc6f1750130a91c07bc9c56ef'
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
	  accountInfo.basics = data.account;
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}

function filterTransactionTypes(trade)
{
	//for (const trade of data) //loop through trades
	//{
		switch(trade.type)
		{
			case "ORDER_FILL": 		saveTrades(trade); 		break;
			case "TRANSFER_FUNDS" :	addUpTransfers(trade);	break;
			case "STOP_LOSS_ORDER": populateSL(trade);		break;
			case "TAKE_PROFIT_ORDER": populateTP(trade); 	break;
			default:										break;
		}
	//}
}

function setAccountVariables()
{
	accountInfo.symbols = [];
	
	accountInfo.bestProfit = 0;
	accountInfo.worstLoss = 0;

	accountInfo.totalProfits = 0;	//amount of money made
	accountInfo.totalLosses = 0;	//amount of money lost
	
	accountInfo.mostPips = 0;
	accountInfo.worstPips = 0;

	balanceAmount = accountInfo.initialBalance = 100000;	//TODO: hard code this for now, but circle back
	accountInfo.Highest = 0;	//the most profit I've had in the account at once
	
	accountInfo.deposits = 0;
	accountInfo.withdrawals = 0;
	
	accountInfo.TradesWon = 0;

	accountInfo.trades = [];

	accountInfo.totalTradeDuration = 0;
}

export function storeMoreValues()
{
	accountInfo.totalTrades = accountInfo.trades.length;
	accountInfo.TradesWon = getLongsWon() + getShortsWon();
}

export function getLongsWon()
{
	let num = 0;
	accountInfo.symbols.forEach(function(item) 
	{
		num += item.longsWon;
	});
	return num;
}

export function getShortsWon()
{
	let num = 0;
	accountInfo.symbols.forEach(function(item) 
	{
		num += item.shortsWon;
	});
	return num;
}

function setBestWorstTrade(num)
{
	if(num > accountInfo.bestProfit)
	{
		accountInfo.bestProfit = num;
	}
	else if (num < accountInfo.worstLoss)
	{
		accountInfo.worstLoss = num;
	}
}

function setPipStats(pips, profit)
{	
	if(parseFloat(profit) < 0)
	{
		if(pips > accountInfo.worstPips)
			accountInfo.worstPips = pips;
	}
	else
	{
		if(pips > accountInfo.mostPips)
			accountInfo.mostPips = pips;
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
	if( (accountInfo.Highest + accountInfo.initialBalance) < balanceAmount)	//to avoid multiple subtracts
	{
		accountInfo.Highest = balanceAmount - accountInfo.initialBalance;
	}
}

export function getAvgTradeDuration()
{
    var x = totalTradeLength / accountInfo.totalTrades;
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
			accountInfo.totalTradeDuration += tradeScript.setTradeDuration(t);	//update the total trade duration
		}
	}
	else if (trade.tradeOpened)
	{
		//this is where we use the new TradeClass
		let x = new tradeScript.TradeClass(trade.accountID, trade.instrument, trade.id, trade.price, trade.time, trade.units);
		accountInfo.trades[index] = x;
		index++;
	}
}

function addUpTransfers(transfer)
{
	if(transfer.amount > 0)	//deposit
	{
		accountInfo.deposits += transfer.amount;
	}
	else
	{
		//withdrawal
		accountInfo.withdrawals -= transfer.amount;
	}
}

function findTrade(id)
{
	for (let i = 0; i < accountInfo.trades.length; i++) 
	{
		if(accountInfo.trades[i].id == id)
		{
			return accountInfo.trades[i];
		}
	}
	return null;
}

function updateAccountStats(trade)
{
	let found = false;
	
	if(newSymbol(trade.instrument))
		globalIndex++;
	
	accountInfo.symbols.forEach(function(item) 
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
					accountInfo.totalProfits += profit;
					item.longPips += pips;
				}
				else
				{
					accountInfo.totalLosses += profit;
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
					accountInfo.totalProfits += profit;
					item.shortPips += pips;
				}
				else
				{
					accountInfo.totalLosses += profit;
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
	if(accountInfo.symbols.length > 0)
	{
		accountInfo.symbols.forEach(function(item) 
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
		
		accountInfo.symbols[globalIndex] = instrument;
		return true;
	}
	return false;
}

export function removeTrade(trade)
{
	let index = 0;
	for(const trade in accountInfo.trades)
	{
		if(trade.id == trade.id)
		{
			accountInfo.trades.splice(index, 1);	//remove the trade from the array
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