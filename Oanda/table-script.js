var activeTab ="";

const oandaAccount = new Object();

function GrabPositions()
{
	fetch('https://api-fxpractice.oanda.com/v3/accounts/101-001-26119648-001/positions', {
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
	if(buildSummaryTable(data.positions))
	{
		oandaAccount.lastTransactionID = data.lastTransactionID;
		GrabTradeHistory();
	}
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}

function GrabTradeHistory() 
{
	fetch('https://api-fxpractice.oanda.com/v3/accounts/101-001-26119648-001/trades?state=CLOSED&beforeID=1387', {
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
	oandaAccount.trades = data.trades;
	oandaAccount.totalTrades = data.trades.length;
	// Process the response data here
	if(addHistoryData(data.trades))
	{
		GrabAccountInformation();
	}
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
	populateStats(data.account);
	populateTradesTable(data.account);
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}	
	
function addHistoryData(data) 
{
	var table = document.getElementById("log");
	
    // Create table rows
    for (const object of data) //loop through trades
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
					cell.innerHTML = calculatePips(object.price, object.averageClosePrice, object.instrument);
				break;
				
				case 10:	//profit
					cell.innerHTML = formatAsCurrency(object.realizedPL);
					colorizeLogCells(row, object.realizedPL);
				break;
				
				case 11:	//duration
					cell.innerHTML = getDuration(object.openTime, object.closeTime);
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
	let durationString ='';
	const start = new Date(startDate).getTime();
	const end = new Date(endDate).getTime();

	if (isNaN(start) || isNaN(end)) 
	{
		return "Invalid date format";
	}

	const diff = end - start;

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

function buildSummaryTable(data)
{	
	var table = document.getElementById("summary");
	let index = 0;
	oandaAccount.symbols = [];
	
    // Create table rows
    for (const object of data) //loop through trades
	{	
        const row = table.insertRow();
			
		for (let i = 0; i < 10; i++)	//loop through trade data
		{
			var cell = row.insertCell(i);
			switch(i) 
			{
				case 0:	
					var name = object.instrument;		
					if(newSymbol(index, name))
						index++;
					cell.innerHTML = name;
				break;
				
				case 3:	cell.innerHTML = object.long.pl;	break;
				
				case 6: cell.innerHTML = object.short.pl;	break;
				
				case 9: cell.innerHTML = object.pl;	break;
					
				default:
					break;
			}
		}
	}
	return true;	//to indicate done
}

function populateStats(data)
{
	let gain = 0;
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
			break;
			
		case 8:
			cell.innerHTML = "Abs. Gain";
			break;
				
		case 7:
			cell.innerHTML = "Daily";
			break;
			
		case 6:
			cell.innerHTML = "Monthly";
			break;
			
		case 5: 
			cell.innerHTML = "Balance";
			info.innerHTML = formatAsCurrency(data.balance);
			break;
			
		case 4:
			cell.innerHTML = "Highest";
			break;

		case 3:
			cell.innerHTML = "Profit";
			info.innerHTML = formatAsCurrency(data.pl);
			colorizeText(info, data.pl);
			break;
			
		case 2:
			cell.innerHTML = "Interest";
			info.innerHTML = formatAsCurrency(data.financing);
			colorizeText(info, data.financing);
			break;
			
		case 1:
			cell.innerHTML = "Deposits";
			break;
			
		case 0:
			cell.innerHTML = "Withdrawals";
			break;
				
		default:
				break;
		}
	}
}

function populateTradesTable(data)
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
			   cell3.innerHTML = "Insert Data";
			break;
			
			case 1:
			   var cell1 = row.insertCell(1);
			   cell1.innerHTML = "Insert Data";   
			   
			   var cell2 = row.insertCell(3);
			   cell2.innerHTML = getShortsWon();
				   
			   var cell3 = row.insertCell(5);
			   cell3.innerHTML = "Insert Data";
			break;
			
			case 2:
			   var cell1 = row.insertCell(1);
			   cell1.innerHTML = "Insert Data";   
			   
			   var cell2 = row.insertCell(3);
			   cell2.innerHTML = "Insert Data";
				   
			   var cell3 = row.insertCell(5);
			   cell3.innerHTML = "Insert Data";
			break;
			
			case 3:
			   var cell1 = row.insertCell(1);
			   cell1.innerHTML = "Insert Data";   
			   
			   var cell2 = row.insertCell(3);
			   cell2.innerHTML = "Insert Data";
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

function colorizeLogCells(row, value)
{
	if(value < 0)
		row.className = "lossCell";
	else if (value > 0)
		row.className = "gainCell";	
}

function colorizeText(textElement, value)
{
	if(value < 0)
		textElement.className = "lossText";
	else if (value > 0)
		textElement.className = "gainText";		
}

function newSymbol(index, name)
{	
	if(!oandaAccount.symbols.includes(name))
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
		
		oandaAccount.symbols[index] = instrument;
		return true;
	}
	return false;
}

function updateTrade(obj)
{
	let num = parseFloat(obj.realizedPL);
	oandaAccount.symbols.forEach(function(item) 
	{
		if(item.name == obj.instrument)
		{
			//update trade data in the account object
			if(getAction(obj) == "BUY")
			{
				// update long info
				item.longsTotal++;
				item.longsProfit += num;
				
				if(num > 0)
					item.longsWon++;
			}
			else
			{
				//update short info
				item.shortsTotal++;
				item.shortsProfit += num;
				
				if(num > 0)
					item.shortsWon++;
			}
			
			item.totalTrades++;
			return;
		}
	});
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

console.log(oandaAccount);