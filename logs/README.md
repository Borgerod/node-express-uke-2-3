view live logs:
Get-Content .\logs\reqLog.txt -Wait
Get-Content .\logs\eventLog.txt -Wait

# Show the last 20 lines of the request log

Get-Content .\logs\reqLog.txt -Tail 20

# Show the last 20 lines of the event log

Get-Content .\logs\eventLog.txt -Tail 20
