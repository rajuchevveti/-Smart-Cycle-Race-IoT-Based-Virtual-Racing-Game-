from flask import Flask, render_template, request, jsonify
import time

app = Flask(__name__)

# --- UPGRADE FOR MULTIPLAYER ---
# Instead of one variable, we use a dictionary to store data for each player.
# We'll also store a 'last_update' timestamp to know if a player is disconnected.
players_data = {
    "Player 1": {"rpm": 0, "last_update": time.time()}
}

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/update', methods=['POST'])
def update_data():
    # The NodeMCU will now send its name ('player') and its RPM data.
    player_id = request.form.get('player', 'Player 1')
    rpm = int(request.form.get('rpm', 0))
    
    players_data[player_id] = {
        "rpm": rpm,
        "last_update": time.time()
    }
    
    print(f"Received update from '{player_id}': RPM = {rpm}")
    return "OK", 200

@app.route('/data')
def get_data():
    # The website will get the data for ALL players at once.
    return jsonify(players_data)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)