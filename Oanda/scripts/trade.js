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
		
		this.action = units;
	}
	
	set action(x)
	{
		if(x > 0)
		{
			this.action = "BUY";
		}
		else if (x < 0)
		{
			this.action = "SELL";
		}
	}
	
	closeTrade(closePrice, timeStamp, profit)
	{
		this.closePrice = closePrice;
		this.closeDate = timeStamp;
		this.profit = profit;
	}

    getDuration(startDate, endDate) 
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

	convertDuration(diff)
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

	getAction(trade)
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

	calculatePips(x, y, symbol)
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
}