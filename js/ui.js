// UI
function updateUI(deathMsg = '') {
    const laborEff = getLaborEff(state.sticks > 0);
    const foodWorkers = getFoodWorkers();
    const free = getFree();
    const consumption = state.people;
    const toolConsumption = Math.floor(state.people * 0.25);
    
    document.getElementById('people').textContent = state.people;
    document.getElementById('labor').textContent = laborEff.toFixed(2);
    document.getElementById('consumption').textContent = consumption;
    document.getElementById('foodWorkers').textContent = foodWorkers;
    document.getElementById('tools').textContent = toolConsumption;
    document.getElementById('science').textContent = Math.floor(state.science);
    document.getElementById('free').textContent = free;
    document.getElementById('priests').textContent = state.priests;
    document.getElementById('woodworkers').textContent = state.woodWorkers;
    document.getElementById('stickTicks').textContent = Math.floor(state.sticks) + '/' + stickCap();
    document.getElementById('tick').textContent = state.tick;
    
    document.getElementById('death-msg').textContent = deathMsg;
    
    // Donut: food/wood distribution
    const foodPercent = (foodWorkers / state.foodSlots) * 50;
    const woodPercent = (state.woodWorkers / state.woodSlots) * 50;
    
    document.getElementById('donut').style.background = 
        `conic-gradient(#4aff8a 0% ${foodPercent}%, #2a4a2a ${foodPercent}% ${foodPercent + woodPercent}%, #1a1a2e ${foodPercent + woodPercent}% 100%)`;
    
    document.getElementById('donut-food').textContent = `${foodWorkers}/${state.foodSlots}`;
    document.getElementById('donut-wood').textContent = `${state.woodWorkers}/${state.woodSlots}`;
    
    // Button states
    document.getElementById('btn-literacy').disabled = state.science < state.literacyCost;
    document.getElementById('literacy-cost').textContent = `${state.literacyCost} наука → +1% эффективности`;
    document.getElementById('btn-priest').disabled = free < 1;
    document.getElementById('btn-wood').disabled = free < 1 || state.woodWorkers >= state.woodSlots;
}

    // Territory button
    const tBtn = document.getElementById('btn-territory');
    const tCost = document.getElementById('territory-cost');
    if (tBtn && tCost) {
        if (state.territoryLevel >= 5) {
            tBtn.disabled = true;
            tCost.textContent = 'максимальный уровень (200 мест)';
        } else {
            const cost = territoryCost(state.territoryLevel);
            tBtn.disabled = state.science < cost;
            tCost.textContent = cost + ' наука → ' + state.foodSlots + ' → ' + (state.foodSlots + 25) + ' мест';
        }
    }
