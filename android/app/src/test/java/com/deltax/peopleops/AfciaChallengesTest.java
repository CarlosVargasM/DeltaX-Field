package com.deltax.peopleops;
import org.junit.Test;
import static org.junit.Assert.*;
public class AfciaChallengesTest {
 @Test public void fourRewardsOnlyForCorrectAnswers(){int n=0;for(var q:AfciaChallenges.ITEMS){assertEquals(n,AfciaChallenges.advance(n,(q.correct()+1)%3));assertFalse(q.rewardEs().isBlank());n=AfciaChallenges.advance(n,q.correct());}assertEquals(4,n);assertEquals(4,AfciaChallenges.advance(4,0));}
 @Test public void distinctRewards(){java.util.Set<String> rewards=new java.util.HashSet<>();for(var q:AfciaChallenges.ITEMS)rewards.add(q.rewardEs());assertEquals(4,rewards.size());}
}
