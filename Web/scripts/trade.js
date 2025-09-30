export class TradeClass 
{
	constructor(accountID, instrument, id, openPrice, timeStamp, units)
	{
		this.accountID = accountID;
		this.instrument = instrument;
		this.id = id;
		this.openPrice = openPrice;
		this.openDate = timeStamp;
		this.units = units;
	}

	closeTrade(closePrice, timeStamp, profit)
	{
		this.closePrice = closePrice;
		this.closeDate = timeStamp;
		this.profit = profit;
		this.setAction();
		this.pips = calculatePips(this.openPrice, this.closePrice, this.instrument);
		this.duration = convertDuration(setTradeDuration(this));
	}
	
	setAction()
	{
		//open price vs close price
		if(this.closePrice > this.openPrice)	//long trade
		{
			this.action = "BUY";
		}
		else if (this.closePrice < this.openPrice)	//short trade
		{
			this.action = "SELL";
		}
		else
		{
			this.action = "ERROR";	//no action taken
			this.pips = 0;
			return;
		}
	}

	setStopLoss(SL, time)
	{
		let modTime = new Date(time);
		if( (this.stopLossSetTime > modTime) || this.stopLossSetTime == undefined)	//more recent time, take this modification
		{
			this.stopLossSetTime = modTime;
			this.stopLoss = SL;
		}	
	}

	setTakeProfit(TP, time)
	{
		let modTime = new Date(time);
		if( (this.takeProfitSetTime > modTime) || this.takeProfitSetTime == undefined)	//more recent time, take this modification
		{
			this.takeProfitSetTime = modTime;
			this.takeProfit = TP;
		}	
	}
}

export function setTradeDuration(trade)
{
	const start = new Date(trade.openDate).getTime();
	const end = new Date(trade.closeDate).getTime();

	if (isNaN(start) || isNaN(end)) 
	{
		return "Invalid date format";
	}

	const diff = end - start;
	return diff;
}

export function convertDuration(diff)
{
	let durationString ='';
	
	const days = Math.floor(diff / (1000 * 60 * 60 * 24));
	const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
	const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
	const seconds = Math.floor((diff % (1000 * 60)) / 1000);

	if(days > 1)
		durationString += days + ' days ';
	else if(days == 1)
		durationString += days + ' day ';

	if(hours > 1)
		durationString += hours + ' hours ';
	else if(hours == 1)
		durationString += hours + ' hour ';

	if(minutes > 0)
	{
		durationString += minutes + ' minutes and ';
	}
	else if (days == 0 && hours == 0)
	{
		//less than a minutes isnt a real trade, remove
		return "DELETE ME";
	}

	if(seconds > 0)
		durationString += seconds + ' seconds';
	
	return durationString;
}

function calculatePips(x, y, symbol)
{
	let num = 0;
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