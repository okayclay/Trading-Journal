class TradeClass 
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
}