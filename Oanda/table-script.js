let TestData = [
    { Name: 'John Doe', Age: 30, City: 'New York', OpenDate: "TODAY", CloseDate: "Tomorrow", Symbol: "E/U", Action: "Sell", Units: 1 },
    { Name: 'Jane Smith', Age: 25, City: 'Los Angeles',OpenDate: "TODAY", CloseDate: "Tomorrow", Symbol: "U/J", Action: "Buy", Units: 1 }
];

var yourGlobalVariable; 
var parsedData;

function GrabOandaData() {
	fetch('https://api-fxpractice.oanda.com/v3/accounts/101-001-26119648-001/transactions/idrange?from=979&to=1059&type=MARKET_ORDER', {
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
	addData(data.transactions);
	console.log(data.transactions);
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}
    
function addData(data) {
	var table = document.getElementById("log");
	console.log("ADD DATA FROM " + data); // Example: Logging the data to the console
	
    // Create table rows
    for (const object of data) 
	{
        const row = table.insertRow();
		
		for (let i = 0; i < 2; i++)
		{
			var cell = row.insertCell(i);
			switch(i) 
			{
			  case 0:
					cell.innerHTML = convertDate(object.time);
				break;
			  case 1:
					cell.innerHTML = object.instrument;
				break;
			  default:
				// code block
			}
		}
    }
}

function convertDate(time)
{
	//grab the year
	let year;
	let yearIndex = time.indexOf("-");
	//console.log("Year index: " + yearIndex);
	if(yearIndex > -1)	//meaning we found it
	{
		year = time.substring(0, yearIndex);
		
		if(year)
		{
			yearIndex+=1;
		//	console.log("Add 1 so now index is " + yearIndex);
			console.log("Year: " + year);		
				
			let monthIndex = time.lastIndexOf("-");
			let month = time.substring(yearIndex, monthIndex);	//month will only hold 2 digit value
			
			if(month)
			{
			//	console.log("Month: " + month);
				monthIndex +=1;	//to ignore the dash
				let timeIndex = time.indexOf("T");	//this is where the date ends and the time begins
				let day = time.substring(monthIndex, timeIndex);
				if(day)
				{
				//	console.log("Day: " + day);			
					let formattedDate = month + "/" + day + "/" + year;
					return formattedDate;
				}		 
			}	
		}
	}	
}