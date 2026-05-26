import { Network, Aptos, AptosConfig } from '@aptos-labs/ts-sdk';

// Connect to Aptos blockchain for ShelbyNet
const aptosConfig = new AptosConfig({
  network: Network.SHELBYNET,
  fullnode: "https://api.shelbynet.shelby.xyz/v1",
  indexer: "https://api.shelbynet.shelby.xyz/v1/graphql",
});

const aptosClient = new Aptos(aptosConfig);

async function testConnections() {
  console.log('🔗 Testing Shelby Network Connections...\n');

  try {
    // Test Aptos blockchain connection
    console.log('⛓️  Testing Aptos Blockchain (ShelbyNet)...');
    const ledgerInfo = await aptosClient.getLedgerInfo();
    console.log('✅ Aptos Ledger Info:', {
      chainId: ledgerInfo.chain_id,
      epoch: ledgerInfo.epoch,
      blockHeight: ledgerInfo.block_height,
    });

    // Test GraphQL indexer connection with introspection
    console.log('\n🗄️  Testing GraphQL Indexer...');
    const indexerHealth = await fetch('https://api.shelbynet.shelby.xyz/v1/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: `{
          __schema {
            queryType {
              name
            }
          }
        }`
      })
    });

    if (indexerHealth.ok) {
      const indexerData = await indexerHealth.json();
      console.log('✅ GraphQL Indexer connected:', indexerData.data);
    } else {
      console.log('❌ GraphQL Indexer error:', indexerHealth.status, indexerHealth.statusText);
    }

    // Test Shelby-specific Aptos modules
    console.log('\n🏛️  Testing Shelby Smart Contracts...');
    try {
      // Try to get general account resources to see what's available
      const resources = await aptosClient.getAccountResources({
        accountAddress: "0x1" // Standard Aptos framework account
      });
      const shelbyResources = resources.filter(r => r.type.includes('shelby') || r.type.includes('Shelby'));
      console.log('✅ Shelby-related resources found:', shelbyResources.length);

      // Try to get recent transactions to see Shelby activity
      const transactions = await aptosClient.getTransactions();
      console.log('✅ Recent transactions:', transactions.length);

    } catch (error) {
      console.log('❌ Shelby Smart Contracts error:', error instanceof Error ? error.message : error);
    }

    // Test Explorer API
    console.log('\n🌐 Testing Explorer API...');
    const explorerResponse = await fetch('https://explorer.shelby.xyz/shelbynet/api/v1/chain');
    if (explorerResponse.ok) {
      const explorerData = await explorerResponse.json();
      console.log('✅ Explorer API connected:', explorerData);
    } else {
      console.log('❌ Explorer API error:', explorerResponse.status);
    }

  } catch (error) {
    console.error('❌ Connection test failed:', error);
  }
}

testConnections();