import * as accountScript from './account.js';

var activeTab ="";

let globalIndex = 0;
let okayToOpen = false;
let totalProfits = 0;	//amount of money made
let totalLosses = 0;	//amount of money lost

var myVar;

$(document).ready(function() {
	// Call the function defined in script1.js
	initializePage();
	assignEventHandlers();
  });

function initializePage()
{
	displayLoading();	//loading animation

	if(accountScript)
	{
		//console.log("successfully loaded account script\n");
		accountScript.grabAccountData();
		myVar = setTimeout(buildTables, 5500);	//wait for the account data to load before building tables	
	}
	else
		console.log("failed to load account script\n");
}

function assignEventHandlers()
{
	//set up tabs
	const stab = document.getElementById("statsTab");
	const tTab = document.getElementById("tradesTab");
	const tab = document.getElementById("summaryTab");
	const htab = document.getElementById("historyTab");

	if(stab)
		stab.addEventListener("click", function(event) { openTab(event, 'US');});
	else
		console.log("failed to load stats tab\n");

	if(tTab)
		tTab.addEventListener("click", function(event) { openTab(event, 'London'); });
	else
		console.log("failed to load trades tab\n");

	if(tab)
		tab.addEventListener("click", function(event) { openTab(event, 'Paris'); });
	else
		console.log("failed to load summary tab\n");

	if(htab)
		htab.addEventListener("click", function(event) { openTab(event, 'Tokyo'); });
	else
		console.log("failed to load history tab\n");
}

function displayLoading()
{
	document.getElementById("loader").style.display = "block";
	myVar = setTimeout(showPage, 5500);	
}

function showPage()
{
  document.getElementById("loader").style.display = "none";
  document.getElementById("myDiv").style.display = "block";
}
//#endregion api calls

async function buildTables()
{
	//let con1 = await buildTradeHistoryTable();
	accountScript.storeMoreValues();
	
	//let con2 = await buildSummaryTable();
	let con3 = await populateStats();
	//let con4 = await populateTradesTable();
	
	while(!con3)//&&!con1 && !con2 && !con3  && !con4)
	{		
		okayToOpen = false;
	}
	okayToOpen = true;
}	

function buildTradeHistoryTable() 
{
	var table = document.getElementById("log");
    // Create table rows
    for (const object of accountScript.getTrades()) //loop through trades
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
				//	cell.innerHTML = getAction(object);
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
				//	let p = calculatePips(object.price, object.averageClosePrice, object.instrument);
				//	cell.innerHTML = p;
				break;
				
				case 10:	//profit
					cell.innerHTML = formatAsCurrency(object.realizedPL);
				//	colorizeLogCells(row, object);
				//	setBestWorstTrade(object.realizedPL);
				break;
				
				case 11:	//duration
				//	var x = getDuration(object.openTime, object.closeTime);
				//	cell.innerHTML = convertDuration(x);
					break;
				
			  default: console.log("Loop shouldn't get this far"); break;
			}
		}
		//updateTrade(object);
    }
	return true;
}

function openTab(evt, tabName) 
{
  var i, tabcontent, tablinks;
  //console.log('clicked tab: ' + tabName);
  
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
	var table = document.getElementById("statsTable");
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
				gain = (accountScript.oandaAccount.basics.balance - accountScript.oandaAccount.initialBalance) / 1000.0;
				info.innerHTML = gain.toFixed(2) + "%";
				break;
				
			case 8:
				cell.innerHTML = "Abs. Gain";
				let x = 0.0;
				x = accountScript.oandaAccount.Highest / 1000.0;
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
				info.innerHTML = formatAsCurrency(accountScript.oandaAccount.basics.balance);
				break;
				
			case 4:
				cell.innerHTML = "Highest";
				info.innerHTML = formatAsCurrency(accountScript.oandaAccount.Highest);
				colorizeText(info, accountScript.oandaAccount.Highest);
				break;

			case 3:
				cell.innerHTML = "Profit";
				info.innerHTML = formatAsCurrency(accountScript.oandaAccount.basics.pl);
				colorizeText(info, accountScript.oandaAccount.basics.pl);
				break;
				
			case 2:
				cell.innerHTML = "Interest";
				info.innerHTML = formatAsCurrency(accountScript.oandaAccount.basics.financing);
				colorizeText(info, accountScript.oandaAccount.basics.financing);
				break;
				
			case 1:
				cell.innerHTML = "Deposits";
				info.innerHTML = formatAsCurrency(accountScript.oandaAccount.deposits);
				break;
				
			case 0:
				cell.innerHTML = "Withdrawals";
				info.innerHTML = formatAsCurrency(accountScript.oandaAccount.withdrawals);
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