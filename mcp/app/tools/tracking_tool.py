from app.services.gettracking import get_tracking

def register_tools(mcp):

    @mcp.tool
    async def tracking(orderId: str):
        return await get_tracking(orderId)

    @mcp.tool
    async def order_summary(orderId: str):
        return {
            "orderId": orderId,
            "status": "Paid",
            "items": 3,
            "amount": 4500,
        }