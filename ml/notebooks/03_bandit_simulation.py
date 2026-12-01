# %% [markdown]
# # Saathi Stage 2: Contextual Bandit Simulation (Thompson Sampling)
# Dynamically optimizes explanation style for neurodivergent learners.
#
# Arms:
# 0: Analogy (Daily Indian life)
# 1: Step-by-step (Algorithmic / Sequential)
# 2: Visual diagram / Canvas
# 3: Storytelling
# 4: Formal / Rigorous
#
# Reward:
# Improvement delta between verbal teach-back and delayed recall test (0.0 to 1.0).
# NEVER rewarded on time-in-app (prevents addiction mechanisms).

# %%
import numpy as np
import matplotlib.pyplot as plt

ARMS = ["Analogy", "Step-by-Step", "Visual/Canvas", "Storytelling", "Formal"]
NUM_ARMS = len(ARMS)
NUM_STUDENTS = 200
ROUNDS_PER_STUDENT = 10

class ContextualBanditThompsonSampling:
    def __init__(self, n_arms=NUM_ARMS):
        self.n_arms = n_arms
        # Beta distribution prior parameters: alpha (successes), beta (failures)
        self.alpha = np.ones(n_arms)
        self.beta = np.ones(n_arms)

    def select_arm(self, context=None) -> int:
        # Sample theta from Beta(alpha, beta) for each arm
        samples = [np.random.beta(self.alpha[i], self.beta[i]) for i in range(self.n_arms)]
        return int(np.argmax(samples))

    def update(self, arm: int, reward: float):
        # Continuous reward in [0, 1] mapped to Bernoulli outcome
        success = 1 if np.random.rand() < reward else 0
        if success:
            self.alpha[arm] += 1
        else:
            self.beta[arm] += 1

# %%
# True synthetic student reward probabilities (e.g. ADHD visual & analogy preference)
true_arm_rewards = [0.75, 0.60, 0.85, 0.65, 0.35]

bandit = ContextualBanditThompsonSampling()
history_rewards = []
selected_arms = []

for round_num in range(1000):
    chosen_arm = bandit.select_arm()
    selected_arms.append(chosen_arm)
    # Simulate reward from true distribution
    reward = np.random.binomial(1, true_arm_rewards[chosen_arm])
    history_rewards.append(reward)
    bandit.update(chosen_arm, reward)

print("=== Contextual Bandit Optimization Results ===")
for i, arm_name in enumerate(ARMS):
    pull_count = selected_arms.count(i)
    est_prob = bandit.alpha[i] / (bandit.alpha[i] + bandit.beta[i])
    print(f"Arm '{arm_name}': Chosen {pull_count} times, Estimated Win Rate = {est_prob:.2f}")

best_arm = ARMS[np.argmax(bandit.alpha / (bandit.alpha + bandit.beta))]
print(f"\nOptimal pedagogical modality discovered: '{best_arm}'")
