let TestData = [
    { Name: 'John Doe', Age: 30, City: 'New York', OpenDate: "TODAY", CloseDate: "Tomorrow", Symbol: "E/U", Action: "Sell", Units: 1 },
    { Name: 'Jane Smith', Age: 25, City: 'Los Angeles',OpenDate: "TODAY", CloseDate: "Tomorrow", Symbol: "U/J", Action: "Buy", Units: 1 }
];

var yourGlobalVariable; 

function GrabOandaData() {
	fetch('https://api-fxpractice.oanda.com/v3/accounts/101-001-26119648-001/transactions/idrange?from=979&to=1059&type=MARKET_ORDER', {
	  headers: {
		'Authorization': 'Bearer 82ee27471b816c6e08171a0085fc4c30-64edd7e625e10df5609a60b8b7018d8f'
	  }
	})
  .then(response => {
	if (response.ok) {
		globalThis.yourGlobalVariable = response.json(); // Parse the response data as JSON
		return  globalThis.yourGlobalVariable;
	} else {
	  throw new Error('API request failed');
	}
  })
  .then(data => {
	// Process the response data here
	console.log(data); // Example: Logging the data to the console
  })
  .catch(error => {
	// Handle any errors here
	console.error(error); // Example: Logging the error to the console
  });
}
    
function addData(data) {
	var table = document.getElementById("log");
	
    // Create table rows
    data.forEach(item => {
        const row = tbody.insertRow();
        for (const key in item) {
            const cell = row.insertCell();
            cell.textContent = item[key];
        }
    });

    return table;
}

/*
  var row = table.insertRow(0);
  var cell1 = row.insertCell(0);
  var cell2 = row.insertCell(1);
  cell1.innerHTML = "NEW CELL1";
  cell2.innerHTML = "NEW CELL2";
*/