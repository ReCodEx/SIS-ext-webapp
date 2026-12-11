import React from 'react';
import PropTypes from 'prop-types';
import ImmutablePropTypes from 'react-immutable-proptypes';
import { connect } from 'react-redux';
import { FormattedMessage } from 'react-intl';

import Icon, { LoadingIcon } from '../../components/icons';
import { loggedInSisUserSelector } from '../../redux/selectors/sisUsers.js';
import { selectSisUserEmail } from '../../redux/modules/sisUsers.js';
import { getJsData, isLoading } from '../../redux/helpers/resourceManager';

const SelectEmailContainer = ({ id, email, allEmails, loggedInSisUser, selectSisUserEmail }) => {
  const loading = isLoading(loggedInSisUser);
  const emailFailed = Boolean(getJsData(loggedInSisUser)?.emailFailed);

  if (!allEmails || allEmails.length < 2) {
    return loading ? <LoadingIcon /> : email;
  }

  return (
    <>
      {allEmails.map(e => (
        <div
          key={e}
          className={loading ? 'opacity-50' : e === email ? 'fw-bold' : 'timid clickable'}
          onClick={!loading && e !== email ? () => selectSisUserEmail(id, e) : undefined}>
          {loading ? (
            <LoadingIcon gapRight />
          ) : (
            <Icon
              icon={e === email ? 'circle-left' : ['far', 'circle']}
              className={e === email ? 'text-muted' : ''}
              gapRight
            />
          )}
          {e}
        </div>
      ))}

      {emailFailed && (
        <div className="mt-1">
          <Icon icon="triangle-exclamation" className="text-danger" gapRight />
          <FormattedMessage
            id="app.selectEmailContainer.emailFailed"
            defaultMessage="Changing primary email for synchronization failed. Please, reload the page and try again."
          />
        </div>
      )}
    </>
  );
};

SelectEmailContainer.propTypes = {
  id: PropTypes.string.isRequired,
  email: PropTypes.string.isRequired,
  allEmails: PropTypes.arrayOf(PropTypes.string).isRequired,
  loggedInSisUser: ImmutablePropTypes.map,
  selectSisUserEmail: PropTypes.func.isRequired,
};

export default connect(
  state => ({
    loggedInSisUser: loggedInSisUserSelector(state),
  }),
  dispatch => ({
    selectSisUserEmail: (id, email) => dispatch(selectSisUserEmail(id, email)),
  })
)(SelectEmailContainer);
