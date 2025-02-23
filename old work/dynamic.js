window.onload = colorProfits();


function colorProfits()
{
	var cells=document.getElementsByTagName("td"); //select all the table cell tags
    for(var i=0;i<cells.length;i++)
	{  //iterate through each of them
       //check if content is more than 0
       if(parseFloat(cells[i].textContent || cells[i].innerText)>=0)
	   {
		   if(cells[i].cellIndex == 5)	//profit column
				cells[i].style.color="green";		   
       }
	   else
	   {
		   if(cells[i].cellIndex == 5)
			   cells[i].style.color = "red";
	   }
    }
}

function convertType()
{
	var cells=document.getElementsByTagName("td"); //select all the table cell tags
    for(var i=0;i<cells.length;i++)
	{
	}
}