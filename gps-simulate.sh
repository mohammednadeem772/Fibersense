#!/bin/bash
# gps-simulate.sh - Simulate GPS movement for testing

echo "🎭 GPS Movement Simulator"
echo "========================="
echo ""

# Check if adb is available
if ! command -v adb &> /dev/null; then
    echo "❌ Error: ADB not found. Please install Android SDK Platform Tools."
    exit 1
fi

# Check if device is connected
DEVICE=$(adb devices | grep -w "device" | head -n 1 | awk '{print $1}')
if [ -z "$DEVICE" ]; then
    echo "❌ Error: No Android device/emulator connected."
    echo "   Please connect a device or start an emulator."
    exit 1
fi

echo "✅ Connected to device: $DEVICE"
echo ""

# Function to send GPS coordinate
send_gps() {
    local lat=$1
    local lng=$2
    local point_num=$3
    local total=$4
    
    echo "📍 Point $point_num/$total: Lat $lat, Lng $lng"
    
    if [[ "$DEVICE" == emulator-* ]]; then
        # Emulator - use geo fix
        adb -s "$DEVICE" emu geo fix "$lng" "$lat"
    else
        # Real device - use mock location (requires mock location app)
        echo "   ⚠️  Real device detected - using broadcast intent"
        adb -s "$DEVICE" shell "am broadcast -a send.mock --es lat '$lat' --es lng '$lng'"
    fi
}

# Route selection
echo "Select a route to simulate:"
echo "1) Short Walk (200m, 10 points, ~20 seconds)"
echo "2) Square Route (400m, 13 points, ~26 seconds)"
echo "3) Circular Route (600m, 17 points, ~34 seconds)"
echo "4) Long Walk (1km, 18 points, ~36 seconds)"
echo "5) Custom single point"
echo ""
read -p "Enter choice (1-5): " choice

# Speed selection
echo ""
echo "Select walking speed:"
echo "1) Slow (3 seconds per point)"
echo "2) Normal (2 seconds per point)"
echo "3) Fast (1 second per point)"
echo ""
read -p "Enter speed (1-3): " speed_choice

case $speed_choice in
    1) DELAY=3 ;;
    2) DELAY=2 ;;
    3) DELAY=1 ;;
    *) DELAY=2 ;;
esac

echo ""
echo "🚀 Starting simulation with ${DELAY}s delay between points..."
echo ""

case $choice in
    1)
        # Short Walk
        POINTS=(
            "13.0827 80.2707"
            "13.0828 80.2708"
            "13.0829 80.2709"
            "13.0830 80.2710"
            "13.0831 80.2711"
            "13.0832 80.2712"
            "13.0833 80.2713"
            "13.0834 80.2714"
            "13.0835 80.2715"
            "13.0836 80.2716"
        )
        ;;
    2)
        # Square Route
        POINTS=(
            "13.0827 80.2707"
            "13.0830 80.2707"
            "13.0833 80.2707"
            "13.0836 80.2707"
            "13.0836 80.2710"
            "13.0836 80.2713"
            "13.0836 80.2716"
            "13.0833 80.2716"
            "13.0830 80.2716"
            "13.0827 80.2716"
            "13.0827 80.2713"
            "13.0827 80.2710"
            "13.0827 80.2707"
        )
        ;;
    3)
        # Circular Route (simplified)
        POINTS=(
            "13.0831 80.2716"
            "13.0834 80.2715"
            "13.0836 80.2713"
            "13.0836 80.2711"
            "13.0836 80.2709"
            "13.0834 80.2707"
            "13.0831 80.2706"
            "13.0828 80.2707"
            "13.0826 80.2709"
            "13.0826 80.2711"
            "13.0826 80.2713"
            "13.0828 80.2715"
            "13.0831 80.2716"
        )
        ;;
    4)
        # Long Walk
        POINTS=(
            "13.0827 80.2707"
            "13.0829 80.2708"
            "13.0831 80.2709"
            "13.0833 80.2710"
            "13.0835 80.2711"
            "13.0837 80.2712"
            "13.0839 80.2713"
            "13.0841 80.2714"
            "13.0841 80.2716"
            "13.0841 80.2718"
            "13.0841 80.2720"
            "13.0839 80.2721"
            "13.0837 80.2722"
            "13.0835 80.2723"
            "13.0833 80.2724"
            "13.0831 80.2725"
            "13.0829 80.2726"
            "13.0827 80.2727"
        )
        ;;
    5)
        # Custom single point
        echo ""
        read -p "Enter latitude: " custom_lat
        read -p "Enter longitude: " custom_lng
        POINTS=("$custom_lat $custom_lng")
        DELAY=0
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

# Send GPS coordinates
TOTAL=${#POINTS[@]}
for i in "${!POINTS[@]}"; do
    read -r lat lng <<< "${POINTS[$i]}"
    send_gps "$lat" "$lng" "$((i+1))" "$TOTAL"
    
    if [ $i -lt $((TOTAL-1)) ]; then
        sleep $DELAY
    fi
done

echo ""
echo "✅ Simulation complete!"
echo "📊 Sent $TOTAL GPS points"