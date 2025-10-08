
from fastapi import Query, APIRouter
from pydantic import BaseModel
import yfinance as yf
import pandas as pd

router = APIRouter()

def get_sp500_industries():
    # Use a small static list for reliability
    return {
        'Information Technology': [
            {'symbol': 'AAPL', 'name': 'Apple Inc.'},
            {'symbol': 'MSFT', 'name': 'Microsoft Corporation'},
            {'symbol': 'NVDA', 'name': 'NVIDIA Corporation'},
        ],
        'Health Care': [
            {'symbol': 'JNJ', 'name': 'Johnson & Johnson'},
            {'symbol': 'PFE', 'name': 'Pfizer Inc.'},
        ],
        'Financials': [
            {'symbol': 'JPM', 'name': 'JPMorgan Chase & Co.'},
            {'symbol': 'BAC', 'name': 'Bank of America Corporation'},
        ],
    }

# Endpoint to get industries and their companies (symbol + name) from S&P 500
@router.get('/industries')
def get_industries():
    industry_map = get_sp500_industries()
    return {'industries': [
        {'industry': k, 'companies': v} for k, v in industry_map.items()
    ]}

# Endpoint to get companies for a given industry
@router.get('/industry_companies')
def get_industry_companies(industry: str = Query(...)):
    industry_map = get_sp500_industries()
    companies = industry_map.get(industry, [])
    return {'industry': industry, 'companies': companies}



class TickerReq(BaseModel):
    symbol: str

class SymbolsReq(BaseModel):
    symbols: list[str]


@router.post('/quote')
def quote(req: TickerReq):
    t = yf.Ticker(req.symbol)
    hist = t.history(period='1y')
    data = []
    # For demo, generate a mock benchmark and use volume from yfinance
    for idx, row in hist.tail(50).iterrows():
        price = float(row['Close'])
        # Mock benchmark: moving average of close price
        benchmark = float(hist['Close'].rolling(window=10).mean().get(idx, price))
        volume = float(row['Volume']) if 'Volume' in row else 0.0
        data.append({
            'date': str(idx.date()),
            'price': price,
            'benchmark': benchmark,
            'volume': volume
        })
    return {'symbol': req.symbol, 'series': data}

# New endpoint: fetch data for up to 2000 stocks
@router.post('/quotes')
def quotes(req: SymbolsReq):
    # Limit to 2000 symbols for performance
    symbols = req.symbols[:2000]
    tickers = yf.Tickers(' '.join(symbols))
    result = {}
    for sym in symbols:
        t = tickers.tickers.get(sym)
        if t is None:
            result[sym] = {'error': 'not found'}
            continue
        try:
            hist = t.history(period='1mo')
            prices = []
            for idx, row in hist.tail(10).iterrows():
                prices.append({'date': str(idx.date()), 'close': float(row['Close'])})
            info = t.info if hasattr(t, 'info') else {}
            result[sym] = {
                'prices': prices,
                'shortName': info.get('shortName'),
                'sector': info.get('sector'),
                'marketCap': info.get('marketCap'),
            }
        except Exception as e:
            result[sym] = {'error': str(e)}
    return result
