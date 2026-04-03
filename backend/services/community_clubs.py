import re
import requests

DATASET_ID = "d_f706de1427279e61fe41e89e24d440fa"

def parse_description(desc):
    data = {}
    patterns = {
        'postal': r'<th>ADDRESSPOSTALCODE</th>\s*<td>(.*?)</td>',
        'street': r'<th>ADDRESSSTREETNAME</th>\s*<td>(.*?)</td>',
        'block':  r'<th>ADDRESSBLOCKHOUSENUMBER</th>\s*<td>(.*?)</td>',
        'name':   r'<th>NAME</th>\s*<td>(.*?)</td>',
        'link':   r'<th>HYPERLINK</th>\s*<td>(.*?)</td>'
    }
    for key, pattern in patterns.items():
        match = re.search(pattern, desc)
        data[key] = match.group(1) if match and match.group(1) else ''
    return data

def fetch_cc_markers_from_api(dataset_id: str = DATASET_ID):
    url = f"https://api-open.data.gov.sg/v1/public/api/datasets/{dataset_id}/poll-download"
    response = requests.get(url)
    json_data = response.json()

    if json_data['code'] != 0:
        raise RuntimeError(json_data['errMsg'])

    geojson = requests.get(json_data['data']['url']).json()

    clubs = []
    for feature in geojson['features']:
        parsed = parse_description(feature['properties']['Description'])
        coords = feature['geometry']['coordinates'][:2]
        clubs.append({
            'name':        parsed['name'],
            'address':     f"{parsed['block']} {parsed['street']}".strip(),
            'postal':      parsed['postal'],
            'link':        parsed['link'],
            'coordinates': coords,
            'lat':         coords[1],
            'lng':         coords[0],
        })
        print("name", parsed['name'])

    return clubs
