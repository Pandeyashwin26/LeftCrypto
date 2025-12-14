/**
 * Reputation System Library
 * Provides reputation scoring, flag management, and trust calculations
 * Inspired by Ergo Reputation System for the Unstoppable Hackathon
 */

// In-memory storage for hackathon demo (replace with MongoDB in production)
let reputationData = {};
let addressFlags = [];

// Trust levels based on reputation score
export const TRUST_LEVELS = {
    HIGH: { name: 'Trusted', color: 'green', minScore: 70 },
    MEDIUM: { name: 'Neutral', color: 'yellow', minScore: 30 },
    LOW: { name: 'Caution', color: 'orange', minScore: 0 },
    FLAGGED: { name: 'Flagged', color: 'red', minScore: -999 },
};

/**
 * Get reputation data for an address
 */
export function getReputation(address) {
    if (!address) return null;

    const normalizedAddress = address.toLowerCase();

    // Check if address exists in our data
    if (!reputationData[normalizedAddress]) {
        // Initialize new address with default values
        reputationData[normalizedAddress] = {
            address: normalizedAddress,
            successfulTxCount: 0,
            flagCount: 0,
            upvoteCount: 0,
            lastUpdated: new Date().toISOString(),
        };
    }

    const data = reputationData[normalizedAddress];

    // Calculate reputation score
    const score = calculateScore(data);
    const trustLevel = getTrustLevel(score, data.flagCount);

    return {
        ...data,
        score,
        trustLevel,
    };
}

/**
 * Calculate reputation score based on on-chain-like metrics
 */
function calculateScore(data) {
    // Score formula:
    // +10 points per successful transaction
    // +5 points per upvote
    // -20 points per flag
    const txScore = (data.successfulTxCount || 0) * 10;
    const upvoteScore = (data.upvoteCount || 0) * 5;
    const flagPenalty = (data.flagCount || 0) * 20;

    const rawScore = txScore + upvoteScore - flagPenalty;

    // Normalize to 0-100 range
    return Math.max(0, Math.min(100, rawScore));
}

/**
 * Get trust level based on score and flags
 */
function getTrustLevel(score, flagCount) {
    // If heavily flagged, always show as flagged
    if (flagCount >= 3) {
        return TRUST_LEVELS.FLAGGED;
    }

    if (score >= TRUST_LEVELS.HIGH.minScore) {
        return TRUST_LEVELS.HIGH;
    } else if (score >= TRUST_LEVELS.MEDIUM.minScore) {
        return TRUST_LEVELS.MEDIUM;
    } else {
        return TRUST_LEVELS.LOW;
    }
}

/**
 * Record a successful transaction for reputation
 */
export function recordSuccessfulTx(address) {
    if (!address) return false;

    const normalizedAddress = address.toLowerCase();

    if (!reputationData[normalizedAddress]) {
        reputationData[normalizedAddress] = {
            address: normalizedAddress,
            successfulTxCount: 0,
            flagCount: 0,
            upvoteCount: 0,
            lastUpdated: new Date().toISOString(),
        };
    }

    reputationData[normalizedAddress].successfulTxCount += 1;
    reputationData[normalizedAddress].lastUpdated = new Date().toISOString();

    return true;
}

/**
 * Flag an address as suspicious
 */
export function flagAddress(targetAddress, flaggedBy, reason = '') {
    if (!targetAddress || !flaggedBy) return { success: false, error: 'Missing parameters' };

    const normalizedTarget = targetAddress.toLowerCase();
    const normalizedFlagger = flaggedBy.toLowerCase();

    // Check if already flagged by this user
    const existingFlag = addressFlags.find(
        f => f.targetAddress === normalizedTarget && f.flaggedBy === normalizedFlagger
    );

    if (existingFlag) {
        return { success: false, error: 'Already flagged by this address' };
    }

    // Add flag
    addressFlags.push({
        targetAddress: normalizedTarget,
        flaggedBy: normalizedFlagger,
        reason,
        timestamp: new Date().toISOString(),
    });

    // Update reputation data
    if (!reputationData[normalizedTarget]) {
        reputationData[normalizedTarget] = {
            address: normalizedTarget,
            successfulTxCount: 0,
            flagCount: 0,
            upvoteCount: 0,
            lastUpdated: new Date().toISOString(),
        };
    }

    reputationData[normalizedTarget].flagCount += 1;
    reputationData[normalizedTarget].lastUpdated = new Date().toISOString();

    return { success: true, newFlagCount: reputationData[normalizedTarget].flagCount };
}

/**
 * Upvote an address (positive interaction)
 */
export function upvoteAddress(targetAddress, upvotedBy) {
    if (!targetAddress || !upvotedBy) return { success: false, error: 'Missing parameters' };

    const normalizedTarget = targetAddress.toLowerCase();

    if (!reputationData[normalizedTarget]) {
        reputationData[normalizedTarget] = {
            address: normalizedTarget,
            successfulTxCount: 0,
            flagCount: 0,
            upvoteCount: 0,
            lastUpdated: new Date().toISOString(),
        };
    }

    reputationData[normalizedTarget].upvoteCount += 1;
    reputationData[normalizedTarget].lastUpdated = new Date().toISOString();

    return { success: true, newUpvoteCount: reputationData[normalizedTarget].upvoteCount };
}

/**
 * Get flags for an address
 */
export function getFlags(address) {
    if (!address) return [];

    const normalizedAddress = address.toLowerCase();
    return addressFlags.filter(f => f.targetAddress === normalizedAddress);
}

/**
 * Get all reputation data (for leaderboard)
 */
export function getAllReputations() {
    return Object.values(reputationData)
        .map(data => ({
            ...data,
            score: calculateScore(data),
            trustLevel: getTrustLevel(calculateScore(data), data.flagCount),
        }))
        .sort((a, b) => b.score - a.score);
}

/**
 * Check if an address is heavily flagged
 */
export function isHeavilyFlagged(address) {
    const rep = getReputation(address);
    return rep && rep.flagCount >= 3;
}

// Export for testing
export const _internals = {
    reputationData,
    addressFlags,
    resetData: () => {
        reputationData = {};
        addressFlags = [];
    },
};
