import * as tableScript from '../scripts/table-script.js';

$(document).ready(function() {
  tableScript.initializePage();
  inputCSV();
});

function inputCSV()
{
	const fileInput = document.getElementById('csvFile');
    const tableContainer = document.getElementById('tableContainer');

    if(fileInput != null && tableContainer != null) {
    fileInput.addEventListener('change', function(event) {
      const file = event.target.files[0];
      const reader = new FileReader();

      reader.onload = function(e) {
        const csvData = e.target.result;
        const table = csvToHtmlTable(csvData);
        tableContainer.innerHTML = table;
      }

      reader.readAsText(file);
    });
  }
}

function csvToHtmlTable(csv) 
{
  const lines = csv.split('\n');
  let table = '<table>';

  for (let i = 0; i < lines.length; i++) {
	const cells = lines[i].split(',');
	table += '<tr>';
	for (let j = 0; j < cells.length; j++) {
	  if (i === 0) {
		table += `<th>${cells[j]}</th>`;
	  } else {
		table += `<td>${cells[j]}</td>`;
	  }
	}
	table += '</tr>';
  }

  table += '</table>';
  return table;
}