var activeTab ="";

const oandaAccount = new Object();
let globalIndex = 0;
let tradeIndex = 0;
let balanceAmount = 0;
let okayToOpen = false;
let totalProfits = 0;	//amount of money made
let totalLosses = 0;	//amount of money lost
let totalTradeLength = 0;

const delay = ms => new Promise(res => setTimeout(res, ms));

var myVar;

function displayLoading()
{
	myVar = setTimeout(showPage, 5500);	
}

function showPage()
{
  document.getElementById("loader").style.display = "none";
  document.getElementById("myDiv").style.display = "block";
}

async function grabAccountData()
{
	displayLoading();	//loading animation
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

function saveClosedTrades(trade)
{ 
	if(trade.tradesClosed)
	{
		oandaAccount.transactions[tradeIndex] = trade;
		tradeIndex++;
	}
	else if (trade.tradeOpened)
	{
		console.log(trade);
	}
}
//#endregion api calls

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

async function buildTables()
{
	let con1 = await buildTradeHistoryTable();
	storeMoreValues();
	
	let con2 = await buildSummaryTable();
	let con3 = await populateStats();
	let con4 = await populateTradesTable();
	
	while(!con1 && !con2 && !con3 && !con4)
	{		
		okayToOpen = false;
	}
	okayToOpen = true;
}	

function storeMoreValues()
{
	oandaAccount.totalTrades = oandaAccount.trades.length;
	oandaAccount.TradesWon = getLongsWon() + getShortsWon();
}

function buildTradeHistoryTable() 
{
	var table = document.getElementById("log");
	
    // Create table rows
    for (const object of oandaAccount.trades) //loop through trades
	{	
		if(object.realizedPL == 0)
			continue;
		
        const row = table.insertRow();
		
		for (let i = 0; i < 12; i++)	//loop through trade data
		{
			var cell = row.insertCell(i);
			switch(i) 
			{
				case 0:	//open date
					cell.innerHTML = new Date(object.openTime);
				break;
				case 1:	//close
					cell.innerHTML = new Date(object.closeTime);
				break;
				
				case 2:	//Symbol
					cell.innerHTML = object.instrument;
				break;
				
				case 3: // Action
					cell.innerHTML = getAction(object);
				break;
				
				case 4:	//Units
					cell.innerHTML = Math.abs(object.initialUnits);
				break;
				
				case 5:	//SL
					if(object.stopLossOrder)
						cell.innerHTML = object.stopLossOrder.price;
				break;
				
				case 6:	//TP
					if(object.takeProfitOrder)	//we love a null check
						cell.innerHTML = object.takeProfitOrder.price;
				break;
				
				case 7:	//open price
					cell.innerHTML = object.price;
				break
				
				case 8:	//close price
					cell.innerHTML = object.averageClosePrice;
				break;
				
				case 9:	//pips
					let p = calculatePips(object.price, object.averageClosePrice, object.instrument);
					cell.innerHTML = p;
				break;
				
				case 10:	//profit
					cell.innerHTML = formatAsCurrency(object.realizedPL);
					colorizeLogCells(row, object);
					setBestWorstTrade(object.realizedPL);
				break;
				
				case 11:	//duration
					var x = getDuration(object.openTime, object.closeTime);
					cell.innerHTML = convertDuration(x);
					break;
				
			  default: console.log("Loop shouldn't get this far"); break;
			}
		}
		updateTrade(object);
    }
	return true;
}

function getDuration(startDate, endDate) 
{
	const start = new Date(startDate).getTime();
	const end = new Date(endDate).getTime();

	if (isNaN(start) || isNaN(end)) 
	{
		return "Invalid date format";
	}

	const diff = end - start;
	totalTradeLength += diff;	//avg this out later
	return diff;
}

function convertDuration(diff)
{
	let durationString ='';
	
	const days = Math.floor(diff / (1000 * 60 * 60 * 24));
	const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
	const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
	const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
	if(days > 0)
	  durationString += days + ' days ';
  
	if(hours > 0)
		durationString += hours + ' hours ';
  
	if(minutes > 0)
		durationString += minutes + ' minutes and ';
  
	if(seconds > 0)
		durationString += seconds + ' seconds';
	
	return durationString;
}

function getAvgTradeDuration()
{
	var x = totalTradeLength / oandaAccount.totalTrades;
	return convertDuration(x);
}

function getAction(trade)
{
	price = trade.price;
	
	if(trade.takeProfitOrder)	//if TP is higher than opening pricee then this was a buy, and vice versa
	{
		TP = trade.takeProfitOrder.price;
		
		if(TP > price)
			return "BUY";
		else if (TP < price)
			return "SELL";
	}
	
	if(trade.stopLossOrder)
	{
		SL = trade.stopLossOrder.price;
		
		if(SL > price)
			return "SELL";
		else if (SL < price)
			return "BUY";
	}
}

function calculatePips(x, y, symbol)
{
	num = 0;
	if(symbol == "EUR_USD")
	{
		num = (Math.abs(x-y)) / 0.00001;
	}
	else if (symbol == "USD_JPY")
	{
		num = (Math.abs(x-y)) / 0.001;
	}
	
	return Math.ceil(num);	//no decimals, cant have half or quarter of a pip
}

function openTab(evt, tabName) 
{
  var i, tabcontent, tablinks;
  
  if(!okayToOpen)
  {
	  console.log("Not done loading\n");
	  return;
  }
  
  //close all the tabs
  tabcontent = document.getElementsByClassName("tabcontent");
  for (i = 0; i < tabcontent.length; i++) {
    tabcontent[i].style.display = "none";
  }
  
  //reset all the links
  tablinks = document.getElementsByClassName("tablinks");
  for (i = 0; i < tablinks.length; i++) {
    tablinks[i].className = tablinks[i].className.replace(" active", "");
  }
  
  if(activeTab != tabName)	//added the ability to close all tabs
  {
	  //now show & activate the one we selected
	  document.getElementById(tabName).style.display = "block";
	  evt.currentTarget.className += " active";
	  
	  activeTab = tabName;
  }
  else
  {
	  activeTab = ""
  }
}

function buildSummaryTable()
{	
	var table = document.getElementById("summary");
	let index = 0;
	
    // Create table rows
    for (const object of oandaAccount.basics.positions) //loop through trades
	{	
        const row = table.insertRow();
			
		for (let i = 0; i < 10; i++)	//loop through trade data
		{
			var cell = row.insertCell(i);
			switch(i) 
			{
				case 0:	 cell.innerHTML = object.instrument; break;
				
				case 1: cell.innerHTML = oandaAccount.symbols[index].longsTotal;	break;
				
				case 3:	cell.innerHTML = oandaAccount.symbols[index].longsProfit;	break;		
				case 4:	cell.innerHTML = oandaAccount.symbols[index].shortsTotal;	break;
				
				case 6: cell.innerHTML = oandaAccount.symbols[index].shortsProfit;	break;
				
				case 9: cell.innerHTML = object.pl;	break;
					
				default:
					break;
			}
		}
		index++;
	}
	return true;	//to indicate done
}

function populateStats()
{
	var table = document.getElementById("stats");
	for (let i = 0; i < 10; i++)	//loop through trade data
	{
	  var header = table.createTHead();
	  var row = header.insertRow(0);
	  var cell = row.insertCell(0);	//for the table header
	  
	  var info = row.insertCell(1);
	  switch(i) 
	  {
		case 9:	
			cell.innerHTML = "Gain";
			let gain = 0.0;
			gain = (oandaAccount.basics.balance - oandaAccount.initialBalance) / 1000.0;
			info.innerHTML = gain.toFixed(2) + "%";
			break;
			
		case 8:
			cell.innerHTML = "Abs. Gain";
			let x = 0.0;
			x = oandaAccount.Highest / 1000.0;
			info.innerHTML = x.toFixed(2) + "%";	
			colorizeText(info, x);
			break;
				
		case 7:
			cell.innerHTML = "Daily";
			break;
			
		case 6:
			cell.innerHTML = "Monthly";
			break;
			
		case 5: 
			cell.innerHTML = "Balance";
			info.innerHTML = formatAsCurrency(oandaAccount.basics.balance);
			break;
			
		case 4:
			cell.innerHTML = "Highest";
			info.innerHTML = formatAsCurrency(oandaAccount.Highest);
			colorizeText(info, oandaAccount.Highest);
			break;

		case 3:
			cell.innerHTML = "Profit";
			info.innerHTML = formatAsCurrency(oandaAccount.basics.pl);
			colorizeText(info, oandaAccount.basics.pl);
			break;
			
		case 2:
			cell.innerHTML = "Interest";
			info.innerHTML = formatAsCurrency(oandaAccount.basics.financing);
			colorizeText(info, oandaAccount.basics.financing);
			break;
			
		case 1:
			cell.innerHTML = "Deposits";
			info.innerHTML = formatAsCurrency(oandaAccount.deposits);
			break;
			
		case 0:
			cell.innerHTML = "Withdrawals";
			info.innerHTML = formatAsCurrency(oandaAccount.withdrawals);
			break;
				
		default: 	break;
		}
	}
	return true;
}

function populateTradesTable()
{
	let gain = 0;
	let index = 0;
	var table = document.getElementById("trades");
	const rows = table.rows;

// Iterate through rows
	for (let i = 0; i < rows.length; i++) 
	{
		const row = rows[i];
		switch(i)
		{
			case 0:	
			   var cell1 = row.insertCell(1);
			   cell1.innerHTML = oandaAccount.totalTrades;   
			   
			   var cell2 = row.insertCell(3);
			   cell2.innerHTML = getLongsWon();
				   
			   var cell3 = row.insertCell(5);
			   cell3.innerHTML = formatAsCurrency(oandaAccount.bestProfit);
			   colorizeText(cell3, oandaAccount.bestProfit);
			break;
			
			case 1:
			  // var cell1 = row.insertCell(1);
			  // cell1.innerHTML = "Insert Data";   
			   
			   var cell2 = row.insertCell(3);
			   cell2.innerHTML = getShortsWon();
				   
			   var cell3 = row.insertCell(5);
			   cell3.innerHTML = formatAsCurrency(oandaAccount.worstLoss);
			   colorizeText(cell3, oandaAccount.worstLoss);
			break;
			
			case 2:
			   var cell1 = row.insertCell(1);
			   cell1.innerHTML = "Insert Data";
			   
			   var cell2 = row.insertCell(3);
			   var avg = totalProfits / oandaAccount.TradesWon;
			   cell2.innerHTML = formatAsCurrency(avg);
			   colorizeText(cell2, avg);
				   
			   var cell3 = row.insertCell(5);
			   cell3.innerHTML = oandaAccount.mostPips;
			break;
			
			case 3:
			   var cell1 = row.insertCell(1);
			   cell1.innerHTML = getAvgTradeDuration();   
			   
			   var cell2 = row.insertCell(3);
			   var avg = totalLosses / (oandaAccount.totalTrades - oandaAccount.TradesWon);
			   cell2.innerHTML = formatAsCurrency(avg.toFixed(2));
			   colorizeText(cell2, avg);
			   
			   var cell3 = row.insertCell(5);
			   cell3.innerHTML = oandaAccount.worstPips;
			break;
			
			default:	break;
		}
	   
	}
	return true;
}

function formatAsCurrency(num)
{
	const cellValue = parseFloat(num);
	return cellValue.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function colorizeLogCells(row, trade)
{	
	//pips
	let p = calculatePips(trade.price, trade.averageClosePrice, trade.instrument);
	
	//do pips here too
	if(trade.realizedPL < 0)
	{
		//so find worst amount of pips
		row.className = "lossCell";
		
		if(p > oandaAccount.worstPips)
			oandaAccount.worstPips = p;
			
	}
	else if (trade.realizedPL > 0)
	{
		//so find best amount of pips
		row.className = "gainCell";	
		
		if(p > oandaAccount.mostPips)
			oandaAccount.mostPips = p;
	}
}

function colorizeText(textElement, value)
{
	if(value < 0)
		textElement.className = "lossText";
	else if (value > 0)
		textElement.className = "gainText";		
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
		instrument = new Object();
		instrument.name = name;
		instrument.totalTrades = 0;
		
		instrument.shortsTotal = 0;
		instrument.longsTotal = 0;
		
		instrument.longsWon = 0;
		instrument.shortsWon = 0;
		
		instrument.longsProfit = 0;
		instrument.shortsProfit = 0;
		
		oandaAccount.symbols[globalIndex] = instrument;
		return true;
	}
	return false;
}

function updateTrade(obj)
{
	let num = parseFloat(obj.realizedPL);
	let found = false;
	
	if(newSymbol(obj.instrument))
		globalIndex++;
	
	oandaAccount.symbols.forEach(function(item) 
	{
		if(item.name == obj.instrument)
		{
			found = true;
			
			//update trade data in the account object
			if(getAction(obj) == "BUY")
			{
				// update long info
				item.longsTotal++;
				item.longsProfit += num;
				
				if(num > 0)
				{
					item.longsWon++;		
					totalProfits += num;
				}
				else
				{
					totalLosses += num;
				}
			}
			else
			{
				//update short info
				item.shortsTotal++;
				item.shortsProfit += num;
				
				if(num > 0)
				{
					item.shortsWon++;
					totalProfits += num;
				}
				else
				{
					totalLosses += num;
				}
			}
			
			item.totalTrades++;
			return;
		}
	});
	
	if(!found)
		newSymbol(globalIndex, obj.instrument);
		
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