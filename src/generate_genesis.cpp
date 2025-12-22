#include "cryptonote_core/cryptonote_tx_utils.h"
#include "cryptonote_config.h"
#include "string_tools.h"
#include "crypto/crypto.h"
#include <iostream>

using namespace cryptonote;
using namespace epee;

int main() {
    transaction tx;
    uint64_t reward = 10000000000000000ULL;
    account_public_address miner_address;

    // Genesis miner public key from original tx
    crypto::public_key spend_key;
    std::string key_str;
    string_tools::parse_hexstr_to_binbuff("9b2e4c0281c0b02e7c53291a94d1d0cbff8883f8024f5142ee494ffbbd08807121", key_str);
    memcpy(&spend_key, key_str.data(), 32);
    miner_address.m_spend_public_key = spend_key;
    miner_address.m_view_public_key = spend_key; // Same for genesis

    bool r = construct_miner_tx(0, 0, 0, 0, 0, miner_address, tx, "", 1, 1);
    if (!r) {
        std::cout << "Failed to construct tx" << std::endl;
        return 1;
    }

    // Set the reward
    tx.vout[0].amount = reward;

    // Serialize
    blobdata tx_blob;
    r = tx_to_blob(tx, tx_blob);
    if (!r) {
        std::cout << "Failed to serialize tx" << std::endl;
        return 1;
    }

    std::string hex = string_tools::buff_to_hex_nodelimer(tx_blob);
    std::cout << hex << std::endl;

    return 0;
}