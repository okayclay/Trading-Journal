import * as accountScript from './account.js';
import { convertDuration } from './trade.js';

var activeTab ="";
let okayToOpen = false;
let numRows = 14;	//change this when the screen size changes

var myVar;

$(document).ready(function() {
	// Call the function defined in script1.js
	initializePage();
	assignEventHandlers();
  });

function initializePage()
{
	displayLoading();	//loading animation
	checkWindowSize();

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
	//resizing
	//window.addEventListener('resize', checkWindowSize);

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
	let con1 = await buildTradeHistoryTable();
	accountScript.storeMoreValues();
	
	let con2 = await buildSummaryTable();
	let con3 = await populateStats();
	let con4 = await populateTradesTable();
	
	while(!con1 && !con2 && !con3 && !con4)
	{		
		okayToOpen = false;
	}
	okayToOpen = true;
}	

function buildTradeHistoryTable() 
{
	let removeList = [];
	let rowNum = 0;
	var table = document.getElementById("log");
    // Create table rows
    for (const object of accountScript.oandaAccount.trades) //loop through trades
	{	
		if(object.realizedPL == 0)
			continue;
		
        const row = table.insertRow();
		rowNum++;

		for (let i = 0; i < 12; i++)	//loop through trade data
		{
			var cell = row.insertCell(i);
			switch(i) 
			{
				case 0:	//open date
					cell.innerHTML = new Date(object.openDate);
				break;

				case 1:	//close
				if(object.closeDate == undefined)
				{
					removeList.push(object);
					document.getElementById("log").deleteRow(rowNum);	//delete the row
					rowNum--;
					break;
				}
				else
				{		
					cell.innerHTML = new Date(object.closeDate);
				}
				break;
				
				case 2:	//Symbol
					cell.innerHTML = object.instrument;
				break;
				
				case 3: // Action
					cell.innerHTML = object.action;
				break;
				
				case 4:	//Units
					cell.innerHTML = Math.abs(object.units);
				break;
				
				case 5:	//SL
					if(object.stopLoss)
						cell.innerHTML = object.stopLoss;
				break;
				
				case 6:	//TP
					if(object.takeProfit)	//we love a null check
						cell.innerHTML = object.takeProfit;
				break;
				
				case 7:	//open price
					cell.innerHTML = object.openPrice;
				break
				
				case 8:	//close price
					cell.innerHTML = object.closePrice;
				break;
				
				case 9:	//pips
					cell.innerHTML = object.pips;
				break;
				
				case 10:	//profit
					cell.innerHTML = formatAsCurrency(object.profit);
					colorizeLogCells(row, object.profit, object.pips);
				break;
				
				case 11:	//duration
				if(object.duration == "DELETE ME")
				{
					removeList.push(object);
					document.getElementById("log").deleteRow(rowNum);	//delete the row
					rowNum--;
				}
				else
				{
					cell.innerHTML = object.duration;
				}
					break;
				
			  default: console.log("Loop shouldn't get this far"); break;
			}
		}
    }

	for(const trade in removeList)
	{
		accountScript.removeTrade(trade);	//remove the trade from the list
	}
	removeList = [];	//clear the list

	
  	getPagination('#log');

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
    for (const object of accountScript.oandaAccount.symbols) //loop through trades
	{	   
		let totalWon = 0
		var row = table.insertRow(0);	//add a row
		for (let i = 0; i < 12; i++)	//loop through trade data
		{
			var cell = row.insertCell(0);	//add a cell
		 	switch(i)
		 	{
		 		case 11: 
				cell.innerHTML = accountScript.oandaAccount.symbols[index].name; 
				cell.style.width = "10.5%";
				break;

				case 10: 
				cell.innerHTML = accountScript.oandaAccount.symbols[index].longsTotal;
				cell.style.width = "8%";
				break;

				case 9: 
				cell.innerHTML = accountScript.oandaAccount.symbols[index].longPips; 
				colorizeText(cell, accountScript.oandaAccount.symbols[index].longPips);
				cell.style.width = "6%";
				break;

				case 8: 
				cell.innerHTML = formatAsCurrency(accountScript.oandaAccount.symbols[index].longsProfit); 
				colorizeText(cell, accountScript.oandaAccount.symbols[index].longsProfit);
				cell.style.width = "10%";
				break;

				case 7: 
				cell.innerHTML = accountScript.oandaAccount.symbols[index].shortsTotal;
				cell.style.width = "8%";
				break;

				case 6: 
				cell.innerHTML = accountScript.oandaAccount.symbols[index].shortPips; 
				colorizeText(cell, accountScript.oandaAccount.symbols[index].shortPips);
				cell.style.width = "6%";
				break;

				case 5:
				cell.innerHTML = formatAsCurrency(accountScript.oandaAccount.symbols[index].shortsProfit); 
				colorizeText(cell, accountScript.oandaAccount.symbols[index].shortsProfit);
				cell.style.width = "10%";
				break;

				case 4: 
				cell.innerHTML = accountScript.oandaAccount.symbols[index].totalTrades;
				cell.style.width = "8%"; 
				break;

				case 3: 
				let pips = accountScript.oandaAccount.symbols[index].shortPips + accountScript.oandaAccount.symbols[index].longPips;
				cell.innerHTML = pips; 
				colorizeText(cell, pips);
				cell.style.width = "6%";
				break;

				case 2: 
				let x = accountScript.oandaAccount.symbols[index].shortsProfit + accountScript.oandaAccount.symbols[index].longsProfit;
				cell.innerHTML = formatAsCurrency(x); 
				colorizeText(cell, x);
				cell.style.width = "9.75%";
				break;

				case 1:
					let pb = Math.round((totalWon / accountScript.oandaAccount.symbols[index].totalTrades) * 100)
					cell.innerHTML =  pb + "%"; 
					colorizeLogCells(cell, pb);
				break;
				case 0: 
					totalWon = (accountScript.oandaAccount.symbols[index].longsWon + accountScript.oandaAccount.symbols[index].shortsWon);
					let loss = (accountScript.oandaAccount.symbols[index].totalTrades - totalWon);
					let percent = Math.round((loss / accountScript.oandaAccount.symbols[index].totalTrades) * 100);
					cell.innerHTML = percent + "%"; 
					colorizeLogCells(cell, -percent);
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
	for (let i = 0; i < 8; i++)	//loop through trade data
	{
	  var header = table.createTHead();
	  var row = header.insertRow(0);
	  var cell = row.insertCell(0);	//for the table header
	  
	  var info = row.insertCell(1);
	  switch(i) 
	  {
			case 7:	
				cell.innerHTML = "Gain";
				let gain = 0.0;	
				gain = (accountScript.oandaAccount.basics.balance - accountScript.oandaAccount.initialBalance) / 1000.0;
				info.innerHTML = gain.toFixed(2) + "%";
				break;
				
			case 6:
				cell.innerHTML = "Abs. Gain";
				let x = 0.0;
				x = accountScript.oandaAccount.Highest / 1000.0;
				info.innerHTML = x.toFixed(2) + "%";	
				colorizeText(info, x);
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
	var table = document.getElementById("tradesTable");
	const rows = table.rows;

	// Iterate through rows
	for (let i = 0; i < rows.length; i++) 
	{
		const row = rows[i];
		switch(i)
		{
			case 0:	
			   var cell1 = row.insertCell(1);
			   cell1.innerHTML = accountScript.oandaAccount.totalTrades;   
			   
			   var cell2 = row.insertCell(3);
			   cell2.innerHTML = accountScript.getLongsWon();
				   
			   var cell3 = row.insertCell(5);
			   cell3.innerHTML = formatAsCurrency(accountScript.oandaAccount.bestProfit);
			   colorizeText(cell3, accountScript.oandaAccount.bestProfit);
			break;

			case 1:
				var cell1 = row.insertCell(1);
				cell1.innerHTML = convertDuration( accountScript.oandaAccount.totalTradeDuration / accountScript.oandaAccount.totalTrades );

				var cell2 = row.insertCell(3);
				cell2.innerHTML = accountScript.getShortsWon();

				var cell3 = row.insertCell(5);
				cell3.innerHTML = formatAsCurrency(accountScript.oandaAccount.worstLoss);
				colorizeText(cell3, accountScript.oandaAccount.worstLoss);
				break;

			case 2:
				var cell1 = row.insertCell(1);

				let x = accountScript.oandaAccount.totalProfits / accountScript.oandaAccount.totalTrades;
				cell1.innerHTML = formatAsCurrency(x);
				colorizeText(cell1, x);

				var cell2 = row.insertCell(3);
				cell2.innerHTML = accountScript.oandaAccount.mostPips;

				var cell3 = row.insertCell(5);
				cell3.innerHTML = accountScript.oandaAccount.worstPips;
				break;

			case 3:
				var cell1 = row.insertCell(1);

				let y = accountScript.oandaAccount.totalLosses / accountScript.oandaAccount.totalTrades;
				cell1.innerHTML = formatAsCurrency(y);
				colorizeText(cell1, y);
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

function colorizeLogCells(row, num)
{
	if(num < 0)
	{
		//so find worst amount of pips
		row.className = "lossCell";
	}
	else if (num > 0)
	{
		//so find best amount of pips
		row.className = "gainCell";	
	}
}

function colorizeText(textElement, value)
{
	if(value < 0)
		textElement.className = "lossText";
	else if (value > 0)
		textElement.className = "gainText";		
}

function getPagination(table) 
{
	checkWindowSize();

    $('.pagination').html(''); // reset pagination
    var trnum = 0; // reset tr counter
    var maxRows = numRows; // get Max Rows from select option
    var totalRows = $(table + ' tbody tr').length; // numbers of rows
    $(table + ' tr:gt(0)').each(function() { // each TR in  table and not the header
      trnum++; // Start Counter
      if (trnum > maxRows) { // if tr number gt maxRows
        $(this).hide(); // fade it out
      }
      if (trnum <= maxRows) {
        $(this).show();
      } // else fade in Important in case if it ..
    }); //  was fade out to fade it in
    if (totalRows > maxRows) { // if tr total rows gt max rows option
      var pagenum = Math.ceil(totalRows / maxRows); // ceil total(rows/maxrows) to get ..
      //	numbers of pages
      for (var i = 1; i <= pagenum;) { // for each page append pagination li
        $('.pagination').append('<li class"wp" data-page="' + i + '">\
		<span>' + i++ + '<span class="sr-only">(current)</span></span>\
		</li>').show();
      } // end for i
    } // end if row count > max rows
    $('.pagination li:first-child').addClass('active'); // add active class to the first li
    $('.pagination li').on('click', function() { // on click each page
      var pageNum = $(this).attr('data-page'); // get it's number
      var trIndex = 0; // reset tr counter
      $('.pagination li').removeClass('active'); // remove active class from all li
      $(this).addClass('active'); // add active class to the clicked
      $(table + ' tr:gt(0)').each(function() { // each tr in table not the header
        trIndex++; // tr index counter
        // if tr index gt maxRows*pageNum or lt maxRows*pageNum-maxRows fade if out
        if (trIndex > (maxRows * pageNum) || trIndex <= ((maxRows * pageNum) - maxRows)) {
          $(this).hide();
        } else {
          $(this).show();
        } //else fade in
      }); // end of for each tr in table
    }); // end of on click pagination list
  // END OF PAGINATION
}

function checkWindowSize()
{
	if (window.matchMedia("(orientation: portrait)").matches) {
		console.log("you're in PORTRAIT mode");
	}

	if (window.matchMedia("(orientation: landscape)").matches) {
		console.log("you're in LANDSCAPE mode");
	}
}