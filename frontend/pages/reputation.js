import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Navbar } from "../components/navbar";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { ReputationBadge } from "../components/reputation-badge";
import { ScamWarning } from "../components/scam-warning";
import { Spotlight } from "../components/ui/spotlight";
import {
    Search,
    Flag,
    ThumbsUp,
    Shield,
    ShieldCheck,
    ShieldX,
    ShieldAlert,
    Trophy,
    Users,
    AlertTriangle,
    CheckCircle2,
    ExternalLink
} from "lucide-react";
import { useAccount } from "wagmi";

/**
 * Reputation Page
 * Manage and view address reputation scores
 * Inspired by Ergo Reputation System for Unstoppable Hackathon
 */
export default function Reputation() {
    const { address: userAddress, isConnected } = useAccount();

    const [searchAddress, setSearchAddress] = useState("");
    const [searchResult, setSearchResult] = useState(null);
    const [searchLoading, setSearchLoading] = useState(false);
    const [leaderboard, setLeaderboard] = useState([]);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionMessage, setActionMessage] = useState(null);

    // Fetch leaderboard on mount
    useEffect(() => {
        fetchLeaderboard();
    }, []);

    const fetchLeaderboard = async () => {
        try {
            const response = await fetch('/api/reputation?all=true');
            const data = await response.json();
            if (data.success) {
                setLeaderboard(data.reputations.slice(0, 10)); // Top 10
            }
        } catch (error) {
            console.error('Error fetching leaderboard:', error);
        }
    };

    const handleSearch = async () => {
        if (!searchAddress.trim()) return;

        setSearchLoading(true);
        setSearchResult(null);

        try {
            const response = await fetch(`/api/reputation?address=${searchAddress}`);
            const data = await response.json();

            if (data.success) {
                setSearchResult({
                    ...data.reputation,
                    flags: data.flags || [],
                });
            }
        } catch (error) {
            console.error('Error searching:', error);
        } finally {
            setSearchLoading(false);
        }
    };

    const handleFlag = async (targetAddress) => {
        if (!isConnected || !userAddress) {
            setActionMessage({ type: 'error', text: 'Please connect your wallet first' });
            return;
        }

        setActionLoading(true);

        try {
            const response = await fetch('/api/reputation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'flag',
                    targetAddress,
                    fromAddress: userAddress,
                    reason: 'Suspicious activity',
                }),
            });

            const data = await response.json();

            if (data.success) {
                setActionMessage({ type: 'success', text: 'Address flagged successfully!' });
                // Refresh search result
                if (searchAddress) handleSearch();
                fetchLeaderboard();
            } else {
                setActionMessage({ type: 'error', text: data.error || 'Failed to flag' });
            }
        } catch (error) {
            setActionMessage({ type: 'error', text: 'Error flagging address' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setActionMessage(null), 3000);
        }
    };

    const handleUpvote = async (targetAddress) => {
        if (!isConnected || !userAddress) {
            setActionMessage({ type: 'error', text: 'Please connect your wallet first' });
            return;
        }

        setActionLoading(true);

        try {
            const response = await fetch('/api/reputation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'upvote',
                    targetAddress,
                    fromAddress: userAddress,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setActionMessage({ type: 'success', text: 'Address upvoted!' });
                if (searchAddress) handleSearch();
                fetchLeaderboard();
            } else {
                setActionMessage({ type: 'error', text: data.error || 'Failed to upvote' });
            }
        } catch (error) {
            setActionMessage({ type: 'error', text: 'Error upvoting address' });
        } finally {
            setActionLoading(false);
            setTimeout(() => setActionMessage(null), 3000);
        }
    };

    const getTrustIcon = (trustLevel) => {
        switch (trustLevel?.name) {
            case 'Trusted':
                return <ShieldCheck className="h-5 w-5 text-green-400" />;
            case 'Neutral':
                return <Shield className="h-5 w-5 text-yellow-400" />;
            case 'Caution':
                return <ShieldAlert className="h-5 w-5 text-orange-400" />;
            case 'Flagged':
                return <ShieldX className="h-5 w-5 text-red-400" />;
            default:
                return <Shield className="h-5 w-5 text-neutral-400" />;
        }
    };

    return (
        <div className="font-sans min-h-screen bg-black/[0.96] antialiased bg-grid-white/[0.02]">
            <Navbar />

            <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="white" />

            <main className="container mx-auto px-4 py-8 max-w-4xl relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-8"
                >
                    <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 mb-3">
                        🛡️ Address Reputation
                    </h1>
                    <p className="text-neutral-400 text-sm md:text-base max-w-xl mx-auto">
                        Check address trust scores, flag suspicious wallets, and build your reputation through positive transactions.
                    </p>
                    <Badge variant="outline" className="mt-3 bg-blue-500/10 border-blue-500/30 text-blue-300">
                        Powered by Ergo Reputation System
                    </Badge>
                </motion.div>

                {/* Action Message */}
                {actionMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`mb-4 p-3 rounded-lg flex items-center gap-2 ${actionMessage.type === 'success'
                                ? 'bg-green-500/20 border border-green-500/30 text-green-300'
                                : 'bg-red-500/20 border border-red-500/30 text-red-300'
                            }`}
                    >
                        {actionMessage.type === 'success' ? (
                            <CheckCircle2 className="h-4 w-4" />
                        ) : (
                            <AlertTriangle className="h-4 w-4" />
                        )}
                        <span className="text-sm">{actionMessage.text}</span>
                    </motion.div>
                )}

                {/* Search Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card className="bg-neutral-900/50 border-neutral-700/50 p-6 mb-6">
                        <h2 className="text-lg font-semibold text-neutral-100 mb-4 flex items-center gap-2">
                            <Search className="h-5 w-5 text-blue-400" />
                            Check Address Reputation
                        </h2>

                        <div className="flex gap-2">
                            <Input
                                type="text"
                                placeholder="Enter wallet address (0x...)"
                                value={searchAddress}
                                onChange={(e) => setSearchAddress(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                className="flex-1 bg-neutral-800 border-neutral-700 text-neutral-100"
                            />
                            <Button
                                onClick={handleSearch}
                                disabled={searchLoading || !searchAddress.trim()}
                                className="bg-blue-600 hover:bg-blue-500 text-white"
                            >
                                {searchLoading ? 'Searching...' : 'Search'}
                            </Button>
                        </div>

                        {/* Search Result */}
                        {searchResult && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-6 p-4 bg-neutral-800/50 rounded-lg border border-neutral-700"
                            >
                                {/* Scam Warning if flagged */}
                                {searchResult.flagCount >= 3 && (
                                    <div className="mb-4">
                                        <ScamWarning
                                            address={searchResult.address}
                                            flagCount={searchResult.flagCount}
                                        />
                                    </div>
                                )}

                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        {getTrustIcon(searchResult.trustLevel)}
                                        <div>
                                            <p className="text-sm font-mono text-neutral-300">
                                                {searchResult.address.slice(0, 10)}...{searchResult.address.slice(-8)}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <ReputationBadge address={searchResult.address} size="md" showScore />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="text-right text-sm">
                                        <p className="text-neutral-400">Score: <span className="text-neutral-200 font-semibold">{searchResult.score}</span></p>
                                        <p className="text-neutral-400">Transactions: <span className="text-neutral-200">{searchResult.successfulTxCount}</span></p>
                                        <p className="text-neutral-400">Upvotes: <span className="text-green-400">{searchResult.upvoteCount}</span></p>
                                        <p className="text-neutral-400">Flags: <span className="text-red-400">{searchResult.flagCount}</span></p>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-2 mt-4 pt-4 border-t border-neutral-700">
                                    <Button
                                        onClick={() => handleUpvote(searchResult.address)}
                                        disabled={actionLoading || searchResult.address.toLowerCase() === userAddress?.toLowerCase()}
                                        variant="outline"
                                        size="sm"
                                        className="bg-green-500/10 border-green-500/30 text-green-300 hover:bg-green-500/20"
                                    >
                                        <ThumbsUp className="h-4 w-4 mr-1" />
                                        Upvote
                                    </Button>
                                    <Button
                                        onClick={() => handleFlag(searchResult.address)}
                                        disabled={actionLoading || searchResult.address.toLowerCase() === userAddress?.toLowerCase()}
                                        variant="outline"
                                        size="sm"
                                        className="bg-red-500/10 border-red-500/30 text-red-300 hover:bg-red-500/20"
                                    >
                                        <Flag className="h-4 w-4 mr-1" />
                                        Flag as Suspicious
                                    </Button>
                                    <a
                                        href={`https://etherscan.io/address/${searchResult.address}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="ml-auto"
                                    >
                                        <Button variant="ghost" size="sm" className="text-neutral-400 hover:text-neutral-200">
                                            <ExternalLink className="h-4 w-4 mr-1" />
                                            Etherscan
                                        </Button>
                                    </a>
                                </div>
                            </motion.div>
                        )}
                    </Card>
                </motion.div>

                {/* Your Reputation (if connected) */}
                {isConnected && userAddress && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <Card className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border-blue-500/30 p-6 mb-6">
                            <h2 className="text-lg font-semibold text-neutral-100 mb-4 flex items-center gap-2">
                                <Users className="h-5 w-5 text-blue-400" />
                                Your Reputation
                            </h2>
                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <p className="text-sm font-mono text-neutral-400 mb-2">
                                        {userAddress.slice(0, 12)}...{userAddress.slice(-10)}
                                    </p>
                                    <ReputationBadge address={userAddress} size="lg" showScore />
                                </div>
                                <p className="text-neutral-400 text-sm">
                                    Build your reputation by completing successful transactions!
                                </p>
                            </div>
                        </Card>
                    </motion.div>
                )}

                {/* Leaderboard */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card className="bg-neutral-900/50 border-neutral-700/50 p-6">
                        <h2 className="text-lg font-semibold text-neutral-100 mb-4 flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-yellow-400" />
                            Reputation Leaderboard
                        </h2>

                        {leaderboard.length === 0 ? (
                            <p className="text-neutral-400 text-sm text-center py-8">
                                No reputation data yet. Be the first to build your reputation!
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {leaderboard.map((rep, index) => (
                                    <div
                                        key={rep.address}
                                        className="flex items-center gap-3 p-3 bg-neutral-800/30 rounded-lg hover:bg-neutral-800/50 transition-colors"
                                    >
                                        <span className={`text-lg font-bold w-6 ${index === 0 ? 'text-yellow-400' :
                                                index === 1 ? 'text-neutral-300' :
                                                    index === 2 ? 'text-orange-400' :
                                                        'text-neutral-500'
                                            }`}>
                                            {index + 1}
                                        </span>
                                        {getTrustIcon(rep.trustLevel)}
                                        <span className="flex-1 font-mono text-sm text-neutral-300">
                                            {rep.address.slice(0, 8)}...{rep.address.slice(-6)}
                                        </span>
                                        <Badge variant="outline" className="bg-neutral-700/50 border-neutral-600 text-neutral-200">
                                            Score: {rep.score}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </motion.div>

                {/* Info Section */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="mt-8 text-center text-neutral-500 text-xs"
                >
                    <p>
                        Reputation scores are calculated based on transaction history, upvotes, and community flags.
                    </p>
                    <p className="mt-1">
                        Inspired by the <a href="https://github.com/reputation-systems/forum-application" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Ergo Reputation System</a>
                    </p>
                </motion.div>
            </main>
        </div>
    );
}
