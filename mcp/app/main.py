from fastapi import FastAPI
from fastmcp import FastMCP

from app.services.gettracking import get_tracking

from app.services.shipment_service import (
    what_is_my_order,
    get_order_status,
    who_send_me_order,
)


app = FastAPI(title="Order Tracking API")

mcp = FastMCP(name="Order Tracking MCP")


@mcp.tool
async def tracking(orderId: str):
    """
    Returns tracking details.
    """
    return await get_tracking(orderId)

@mcp.tool
async def what_is_my_order_tool(orderId: str):
    return await what_is_my_order(orderId)

@mcp.tool
async def get_order_status_tool(orderId: str):
    return await get_order_status(orderId)


@mcp.tool
async def who_send_me_order_tool(orderId: str):
    return await who_send_me_order(orderId)


@mcp.tool
async def order_summary(orderId: str):
    return {
        "orderId": orderId,
        "status": "Paid",
        "items": 3,
        "amount": 4500,
    }


mcp_app = mcp.http_app(path="/")

app = FastAPI(
    title="Order Tracking API",
    lifespan=mcp_app.lifespan
)

@app.get("/")
async def root():
    return {"message": "Order Tracking API"}

# @app.get("/trackingOrder")
# async def track(orderId:str):
#     return await get_tracking(orderId, )


@app.get("/health")
async def health():
    return {"status": "ok"}



# Mount it under /mcp
app.mount("/mcp", mcp_app)